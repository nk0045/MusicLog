const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: true,
      index: true
    },
    rating: {
      type: Number,
      required: true,
      min: 0.5,
      max: 5
    },
    loggedAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

ratingSchema.index({ user: 1, song: 1 }, { unique: true });

module.exports = mongoose.model("Rating", ratingSchema);
