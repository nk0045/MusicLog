const express = require("express");
const Rating = require("../models/Rating");
const Song = require("../models/Song");
const { requireAuth } = require("../middleware/auth");
const { isValidRating } = require("../utils/validators");

const router = express.Router();

router.get("/diary", requireAuth, async (req, res) => {
  try {
    const entries = await Rating.find({ user: req.user._id })
      .populate("song", "songId title artist album year coverUrl")
      .sort({ loggedAt: -1 });

    const diary = entries
      .filter((entry) => entry.song)
      .map((entry) => ({
        songId: entry.song.songId,
        title: entry.song.title,
        artist: entry.song.artist,
        album: entry.song.album,
        year: entry.song.year,
        coverUrl: entry.song.coverUrl,
        rating: entry.rating,
        loggedAt: entry.loggedAt
      }));

    return res.json({ diary });
  } catch {
    return res.status(500).json({ message: "Failed to load diary." });
  }
});

router.put("/ratings/:songId", requireAuth, async (req, res) => {
  try {
    const { songId } = req.params;
    const { rating } = req.body;

    if (!isValidRating(rating)) {
      return res.status(400).json({ message: "Rating must be between 0.5 and 5 in 0.5 steps." });
    }

    const song = await Song.findOne({ songId });
    if (!song) {
      return res.status(404).json({ message: "Song not found." });
    }

    const updated = await Rating.findOneAndUpdate(
      { user: req.user._id, song: song._id },
      { rating: Number(rating), loggedAt: new Date() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({
      message: "Rating saved.",
      rating: {
        songId,
        rating: updated.rating,
        loggedAt: updated.loggedAt
      }
    });
  } catch {
    return res.status(500).json({ message: "Failed to save rating." });
  }
});

router.delete("/ratings/:songId", requireAuth, async (req, res) => {
  try {
    const { songId } = req.params;
    const song = await Song.findOne({ songId });

    if (!song) {
      return res.status(404).json({ message: "Song not found." });
    }

    await Rating.findOneAndDelete({ user: req.user._id, song: song._id });
    return res.json({ message: "Rating removed." });
  } catch {
    return res.status(500).json({ message: "Failed to remove rating." });
  }
});

module.exports = router;
