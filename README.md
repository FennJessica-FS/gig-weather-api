# Gig Weather API

## Overview

This project is a Node.js REST API that integrates with a public geospatial weather service and stores selected data in MongoDB.
The API fetches live weather data based on latitude and longitude and allows users to save a gig check with location, weather, and vibe information.

## Tech Stack

- Node.js
- Express
- MongoDB
- Mongoose
- Open-Meteo API

## Setup Instructions

1. Clone the repository
2. Install dependencies with npm install
3. Create a .env file in the root directory with:
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/gig_weather_db
4. Start the server using node server.js

## API Routes

GET /api/geo-data/live
POST /api/geo-data
GET /api/geo-data
GET /api/geo-data/:id
