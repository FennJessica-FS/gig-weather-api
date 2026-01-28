const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  getLiveGigWeather,
  createGigCheck,
  getAllGigChecks,
  getGigCheckById,
} = require("../controllers/gigController");

const router = express.Router();

// Bonus!!: limit ONLY the live API call route
const liveLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

// When someone does GET /api/geo-data/live → run getLiveGigWeather
router.get("/live", liveLimiter, getLiveGigWeather);

// When someone does POST /api/geo-data → run createGigCheck
router.post("/", createGigCheck);

// When someone does GET /api/geo-data → run getAllGigChecks
router.get("/", getAllGigChecks);

// When someone does GET /api/geo-data/:id → run getGigCheckById
router.get("/:id", getGigCheckById);

module.exports = router;
