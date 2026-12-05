const mongoose = require("mongoose");

const experienceCardSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    title: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false }
);

// Home page content shared by every region. Region-specific copy lives in
// RegionContent instead.
const homeContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "home",
    },
    experience: {
      kicker: { type: String, default: "" },
      title: { type: String, default: "" },
      cards: { type: [experienceCardSchema], default: [] },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HomeContent", homeContentSchema);
