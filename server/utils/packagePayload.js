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

const MAX_LIST_ITEMS = 100;

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

// Accepts a JSON array or a JSON-encoded string of one (multipart sends strings).
const parseJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === "") return [];
  let parsed = value;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch (_error) {
      throw badRequest(`${fieldName} must be valid JSON`);
    }
  }
  if (!Array.isArray(parsed)) {
    throw badRequest(`${fieldName} must be a list`);
  }
  return parsed;
};

// List items may contain commas ("Breakfast, lunch and dinner"), so only the
// array boundaries separate items.
const parseTextList = (value, fieldName) =>
  parseJsonArray(value, fieldName)
    .map((entry) => String(entry ?? "").trim())
    .filter(Boolean)
    .slice(0, MAX_LIST_ITEMS);

const parseCostRows = (value) =>
  parseJsonArray(value, "costRows")
    .map((row) => ({
      label: String(row?.label ?? "").trim(),
      price: String(row?.price ?? "").trim(),
    }))
    .filter((row) => row.label || row.price)
    .slice(0, MAX_LIST_ITEMS);

const parsePackageInput = (body = {}) => {
  const region = (body.region || "").trim() || "Kerala";

  return {
    title: (body.title || "").trim(),
    slug: slugify(body.slug || body.title || ""),
    region,
    duration: (body.duration || "").trim(),
    shortDescription: (body.shortDescription || "").trim(),
    contentHtml: body.contentHtml || "",
    // Only set fields the client sent, so older clients don't wipe them.
    ...(body.inclusions !== undefined
      ? { inclusions: parseTextList(body.inclusions, "inclusions") }
      : {}),
    ...(body.exclusions !== undefined
      ? { exclusions: parseTextList(body.exclusions, "exclusions") }
      : {}),
    ...(body.costRows !== undefined ? { costRows: parseCostRows(body.costRows) } : {}),
    ...(body.costNotes !== undefined ? { costNotes: String(body.costNotes).trim() } : {}),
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
      throw badRequest("Itinerary must be valid JSON");
    }
  }

  if (!Array.isArray(raw)) {
    throw badRequest("Itinerary must be a list of days");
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
