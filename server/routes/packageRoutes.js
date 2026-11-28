const express = require("express");

const {
  listPackages,
  getPackageBySlug,
  createPackage,
  updatePackage,
  deletePackage,
} = require("../controllers/packageController");
const requireAdmin = require("../middleware/requireAdmin");
const uploadPackageImage = require("../middleware/uploadPackageImage");

const router = express.Router();

const packageUploadFields = uploadPackageImage.fields([
  { name: "image", maxCount: 1 },
  { name: "dayImages", maxCount: 60 },
]);

router
  .route("/")
  .get(listPackages)
  .post(requireAdmin, packageUploadFields, createPackage);

router.get("/slug/:slug", getPackageBySlug);
router
  .route("/:id")
  .put(requireAdmin, packageUploadFields, updatePackage)
  .delete(requireAdmin, deletePackage);

module.exports = router;
