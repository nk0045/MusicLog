const mongoose = require("mongoose");

async function connectDb(uri) {
  if (!uri) {
    throw new Error("DATABASE_URL is missing. Set it in your .env file.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}

module.exports = { connectDb };
