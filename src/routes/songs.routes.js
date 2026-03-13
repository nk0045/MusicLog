const express = require("express");
const Song = require("../models/Song");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const songs = await Song.find({}).sort({ createdAt: 1 }).select("songId title artist album year coverUrl");
    return res.json({ songs });
  } catch {
    return res.status(500).json({ message: "Failed to load songs." });
  }
});

module.exports = router;
