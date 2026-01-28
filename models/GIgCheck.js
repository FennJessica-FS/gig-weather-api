const mongoose = require("mongoose");

// Schema for storing gig weather + the vibe check data
const gigCheckSchema = new mongoose.Schema(
  {
    venueName: {
      type: String,
      trim: true,
    },

    vibe: {
      type: String,
      required: true,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
    },

    // GeoJSON location: [longitude, latitude]
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },

    weather: {
      time: String,
      temperatureC: Number,
      windSpeedKph: Number,
    },

    source: {
      type: String,
      default: "open-meteo",
    },

    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Enable geospatial queries if needed later
gigCheckSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("GigCheck", gigCheckSchema);
