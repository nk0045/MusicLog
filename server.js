require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDb } = require("./src/config/db");
const Song = require("./src/models/Song");
const authRoutes = require("./src/routes/auth.routes");
const songRoutes = require("./src/routes/songs.routes");
const ratingRoutes = require("./src/routes/ratings.routes");
const seedSongs = require("./src/data.songs");

const app = express();
const port = Number(process.env.PORT) || 4000;

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(cors({ origin: corsOrigin === "*" ? true : corsOrigin }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/api", ratingRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

async function start() {
  await connectDb(process.env.DATABASE_URL);

  const songCount = await Song.countDocuments();
  if (songCount === 0) {
    await Song.insertMany(seedSongs);
    console.log("Seeded songs collection");
  }

  app.listen(port, () => {
    console.log(`MusicLog API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error.message);
  process.exit(1);
});
