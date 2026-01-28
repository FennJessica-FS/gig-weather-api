const GigCheck = require("../models/GigCheck");

// Helper: make sure latitude and longitude are valid numbers
function parseLatLon(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return { error: "lat and lon must be valid numbers" };
  }
  if (latitude < -90 || latitude > 90) {
    return { error: "lat must be between -90 and 90" };
  }
  if (longitude < -180 || longitude > 180) {
    return { error: "lon must be between -180 and 180" };
  }

  return { latitude, longitude };
}

// GET /api/geo-data/live
// Fetch live weather data from the Open-Meteo API
exports.getLiveGigWeather = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    const parsed = parseLatLon(lat, lon);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const { latitude, longitude } = parsed;

    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${encodeURIComponent(latitude)}` +
      `&longitude=${encodeURIComponent(longitude)}` +
      `&current=temperature_2m,wind_speed_10m` +
      `&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(502).json({
        error: "Upstream API error",
        status: response.status,
      });
    }

    const data = await response.json();

    return res.status(200).json({
      lat: latitude,
      lon: longitude,
      time: data?.current?.time,
      temperatureC: data?.current?.temperature_2m,
      windSpeedKph: data?.current?.wind_speed_10m,
      data,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
};

// POST /api/geo-data
// Save a gig check to MongoDB
exports.createGigCheck = async (req, res) => {
  try {
    const { lat, lon, vibe, venueName, notes, weather } = req.body;

    const parsed = parseLatLon(lat, lon);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    if (!vibe || String(vibe).trim().length === 0) {
      return res.status(400).json({ error: "vibe is required" });
    }

    const doc = await GigCheck.create({
      venueName,
      vibe,
      notes,
      location: {
        type: "Point",
        coordinates: [parsed.longitude, parsed.latitude],
      },
      weather: weather || {},
    });

    return res.status(201).json({ message: "Gig check saved ✅", id: doc._id });
  } catch (err) {
    return res.status(500).json({ error: "DB error", details: err.message });
  }
};

// GET /api/geo-data
// Retrieve all saved gig checks
exports.getAllGigChecks = async (req, res) => {
  try {
    const { vibe, start, end } = req.query;

    const filter = {};
    if (vibe) filter.vibe = vibe;

    if (start || end) {
      filter.createdAt = {};
      if (start) filter.createdAt.$gte = new Date(`${start}T00:00:00.000Z`);
      if (end) filter.createdAt.$lte = new Date(`${end}T23:59:59.999Z`);
    }

    const docs = await GigCheck.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ count: docs.length, results: docs });
  } catch (err) {
    return res.status(500).json({ error: "DB error", details: err.message });
  }
};

// GET /api/geo-data/:id
// Retrieve one gig check by MongoDB ID
exports.getGigCheckById = async (req, res) => {
  try {
    const doc = await GigCheck.findById(req.params.id);

    if (!doc) return res.status(404).json({ error: "Not found" });

    return res.status(200).json(doc);
  } catch (err) {
    return res.status(400).json({ error: "Invalid ID", details: err.message });
  }
};
