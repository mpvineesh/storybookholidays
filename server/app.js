const express = require("express");
const cors = require("cors");
const path = require("path");

const aboutContentRoutes = require("./routes/aboutContentRoutes");
const homeContentRoutes = require("./routes/homeContentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const blogRoutes = require("./routes/blogRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const hotelRoutes = require("./routes/hotelRoutes");
const inquiryRoutes = require("./routes/inquiryRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");
const packageRoutes = require("./routes/packageRoutes");
const regionRoutes = require("./routes/regionRoutes");
const regionContentRoutes = require("./routes/regionContentRoutes");
const testimonialRoutes = require("./routes/testimonialRoutes");
const teamMemberRoutes = require("./routes/teamMemberRoutes");

const app = express();

const defaultAllowedOrigins = [
  "https://storybookholidays-india.web.app",
  "https://storybookholidays-india.firebaseapp.com",
];

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([...defaultAllowedOrigins, ...configuredOrigins]);

const isLocalOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.has(origin) || isLocalOrigin(origin)) {
        return callback(null, true);
      }

      const corsError = new Error(`CORS blocked for origin: ${origin}`);
      corsError.statusCode = 403;
      corsError.isCorsError = true;
      return callback(corsError);
    },
  })
);
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Itinerary API is running",
  });
});

app.use("/api/about-content", aboutContentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/home-content", homeContentRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/itineraries", itineraryRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/region-content", regionContentRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/team-members", teamMemberRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(error.errors).map((entry) => entry.message),
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource id",
    });
  }

  if (error.isCorsError) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed",
    });
  }

  console.error(error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

module.exports = app;
