const express = require("express");

const {
  getHomeContent,
  upsertHomeContent,
} = require("../controllers/homeContentController");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

router
  .route("/")
  .get(getHomeContent)
  .put(requireAdmin, upsertHomeContent);

module.exports = router;
