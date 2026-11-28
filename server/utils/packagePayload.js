const { getStoredFileName, getStoredFileUrl } = require("./objectStorage");
const slugify = require("./slugify");

const MAX_ITINERARY_DAYS = 60;

const mapPackageResponse = (req, packageDocument) => {
  const packageObject = packageDocument.toObject
    ? packageDocument.toObject()
    : packageDocument;

  return {
    ...packageObject,
    imageUrl: getStoredFileUrl(req, packageObject.imagePath),
    imageFileName: getStoredFileName(packageObject.imagePath),
    itinerary: (packageObject.itinerary || []).map((day) => ({
      title: day.title || "",
      description: day.description || "",
      imagePath: day.imagePath || "",
      imageOriginalName: day.imageOriginalName || "",
      imageUrl: getStoredFileUrl(req, day.imagePath),
    })),
  };
};

const parsePackageInput = (body = {}) => {
  const region = (body.region || "").trim() || "Kerala";

  return {
    title: (body.title || "").trim(),
    slug: slugify(body.slug || body.title || ""),
    region,
    duration: (body.duration || "").trim(),
    shortDescription: (body.shortDescription || "").trim(),
    contentHtml: body.contentHtml || "",
  };
};

const toNonNegativeInteger = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
};

/**
 * Parses the `itinerary` multipart field: a JSON array of days, each shaped
 * { title, description, imagePath?, newImageIndex? }.
 *  - imagePath keeps an image that is already stored on this package.
 *  - newImageIndex points into the uploaded `dayImages` files.
 * Returns null when the field is absent so callers can leave the itinerary untouched.
 */
const parseItineraryInput = (body = {}) => {
  if (body.itinerary === undefined) return null;

  let raw = body.itinerary;
  if (typeof raw === "string") {
    try {
      raw = raw.trim() ? JSON.parse(raw) : [];
    } catch (_error) {
      const error = new Error("Itinerary must be valid JSON");
      error.statusCode = 400;
      throw error;
    }
  }

  if (!Array.isArray(raw)) {
    const error = new Error("Itinerary must be a list of days");
    error.statusCode = 400;
    throw error;
  }

  return raw.slice(0, MAX_ITINERARY_DAYS).map((day = {}) => ({
    title: String(day.title || "").trim(),
    description: String(day.description || "").trim(),
    imagePath: String(day.imagePath || "").trim(),
    newImageIndex: toNonNegativeInteger(day.newImageIndex),
  }));
};

module.exports = {
  mapPackageResponse,
  parsePackageInput,
  parseItineraryInput,
};
