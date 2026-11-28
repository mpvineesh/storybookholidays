const Package = require("../models/Package");
const { removeStoredFile, uploadBufferToS3 } = require("../utils/objectStorage");
const {
  mapPackageResponse,
  parseItineraryInput,
  parsePackageInput,
} = require("../utils/packagePayload");

const createUniqueSlug = async (baseSlug, existingId = null) => {
  const slugRoot = baseSlug || `package-${Date.now()}`;
  let candidate = slugRoot;
  let counter = 1;

  while (true) {
    const existingPackage = await Package.findOne({
      slug: candidate,
      ...(existingId ? { _id: { $ne: existingId } } : {}),
    });

    if (!existingPackage) {
      return candidate;
    }

    counter += 1;
    candidate = `${slugRoot}-${counter}`;
  }
};

const getUploadedFiles = (req, field) =>
  req.files && Array.isArray(req.files[field]) ? req.files[field] : [];

const removePaths = async (paths) => {
  for (const imagePath of paths.filter(Boolean)) {
    await removeStoredFile(imagePath);
  }
};

const getItineraryImagePaths = (packageEntry) =>
  (packageEntry?.itinerary || []).map((day) => day.imagePath).filter(Boolean);

/**
 * Turns parsed itinerary input into stored day records. Uploads new day images,
 * and only keeps an existing imagePath when it already belongs to this package
 * (clients cannot point a day at an arbitrary stored file).
 * Every uploaded path is pushed to `uploadedPaths` so the caller can roll back.
 */
const buildItinerary = async (days, req, existingPackage, uploadedPaths) => {
  const dayFiles = getUploadedFiles(req, "dayImages");
  const existingDays = existingPackage?.itinerary || [];
  const existingByPath = new Map(
    existingDays.filter((day) => day.imagePath).map((day) => [day.imagePath, day])
  );

  const itinerary = [];
  for (const day of days) {
    let imagePath = "";
    let imageOriginalName = "";

    const file = day.newImageIndex !== null ? dayFiles[day.newImageIndex] : null;
    if (file) {
      imagePath = await uploadBufferToS3(file, "packages", "package-day");
      uploadedPaths.push(imagePath);
      imageOriginalName = file.originalname;
    } else if (day.imagePath && existingByPath.has(day.imagePath)) {
      imagePath = day.imagePath;
      imageOriginalName = existingByPath.get(day.imagePath).imageOriginalName || "";
    }

    itinerary.push({
      title: day.title,
      description: day.description,
      imagePath,
      imageOriginalName,
    });
  }

  return itinerary;
};

const listPackages = async (req, res, next) => {
  try {
    const filter = {};
    const { region } = req.query;

    if (region) {
      filter.region = region.trim();
    }

    const packages = await Package.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: packages.length,
      data: packages.map((entry) => mapPackageResponse(req, entry)),
    });
  } catch (error) {
    return next(error);
  }
};

const getPackageBySlug = async (req, res, next) => {
  try {
    const packageEntry = await Package.findOne({ slug: req.params.slug });

    if (!packageEntry) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: mapPackageResponse(req, packageEntry),
    });
  } catch (error) {
    return next(error);
  }
};

const createPackage = async (req, res, next) => {
  const uploadedPaths = [];

  try {
    const packageInput = parsePackageInput(req.body);
    const itineraryInput = parseItineraryInput(req.body);
    packageInput.slug = await createUniqueSlug(packageInput.slug);

    const [coverFile] = getUploadedFiles(req, "image");
    if (coverFile) {
      const imagePath = await uploadBufferToS3(coverFile, "packages", "package");
      uploadedPaths.push(imagePath);
      packageInput.imagePath = imagePath;
      packageInput.imageOriginalName = coverFile.originalname;
    }

    if (itineraryInput) {
      packageInput.itinerary = await buildItinerary(itineraryInput, req, null, uploadedPaths);
    }

    const packageEntry = await Package.create(packageInput);

    return res.status(201).json({
      success: true,
      data: mapPackageResponse(req, packageEntry),
    });
  } catch (error) {
    await removePaths(uploadedPaths);
    return next(error);
  }
};

const updatePackage = async (req, res, next) => {
  const uploadedPaths = [];

  try {
    const existingPackage = await Package.findById(req.params.id);

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    const packageInput = parsePackageInput(req.body);
    const itineraryInput = parseItineraryInput(req.body);
    packageInput.slug = await createUniqueSlug(
      packageInput.slug || existingPackage.slug,
      existingPackage._id
    );

    const [coverFile] = getUploadedFiles(req, "image");
    if (coverFile) {
      const imagePath = await uploadBufferToS3(coverFile, "packages", "package");
      uploadedPaths.push(imagePath);
      packageInput.imagePath = imagePath;
      packageInput.imageOriginalName = coverFile.originalname;
    }

    if (itineraryInput) {
      packageInput.itinerary = await buildItinerary(
        itineraryInput,
        req,
        existingPackage,
        uploadedPaths
      );
    }

    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      packageInput,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (coverFile && existingPackage.imagePath) {
      await removeStoredFile(existingPackage.imagePath);
    }

    if (itineraryInput) {
      const keptPaths = new Set(getItineraryImagePaths(updatedPackage));
      await removePaths(
        getItineraryImagePaths(existingPackage).filter((imagePath) => !keptPaths.has(imagePath))
      );
    }

    return res.status(200).json({
      success: true,
      data: mapPackageResponse(req, updatedPackage),
    });
  } catch (error) {
    await removePaths(uploadedPaths);
    return next(error);
  }
};

const deletePackage = async (req, res, next) => {
  try {
    const packageEntry = await Package.findByIdAndDelete(req.params.id);

    if (!packageEntry) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    await removePaths([packageEntry.imagePath, ...getItineraryImagePaths(packageEntry)]);

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPackages,
  getPackageBySlug,
  createPackage,
  updatePackage,
  deletePackage,
};
