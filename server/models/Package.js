const mongoose = require("mongoose");

const PACKAGE_REGIONS = ["Kerala", "India", "World"];

const itineraryDaySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    imagePath: {
      type: String,
      trim: true,
      default: "",
    },
    imageOriginalName: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const costRowSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      trim: true,
      lowercase: true,
      unique: true,
    },
    region: {
      type: String,
      trim: true,
      default: "Kerala",
      required: [true, "Region is required"],
    },
    duration: {
      type: String,
      trim: true,
      default: "",
    },
    shortDescription: {
      type: String,
      trim: true,
      default: "",
    },
    contentHtml: {
      type: String,
      required: [true, "Package content is required"],
      default: "",
    },
    imagePath: {
      type: String,
      trim: true,
      default: "",
    },
    imageOriginalName: {
      type: String,
      trim: true,
      default: "",
    },
    // Day-by-day itinerary; the day number is the position in this array.
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },
    // Package-wide details shown after the itinerary.
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    // Price lines such as "Deluxe hotels" / "₹45,000 per person"; free text so
    // admins can write any currency or basis.
    costRows: {
      type: [costRowSchema],
      default: [],
    },
    costNotes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const PackageModel = mongoose.model("Package", packageSchema);
PackageModel.REGIONS = PACKAGE_REGIONS;

module.exports = PackageModel;
