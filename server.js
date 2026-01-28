require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const gigRoutes = require("./routes/gigRoutes");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Gig Weather API running");
});

app.use("/api/geo-data", gigRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
