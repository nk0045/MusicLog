require("dotenv").config();

const { connectDb } = require("../src/config/db");
const Song = require("../src/models/Song");
const seedSongs = require("../src/data.songs");

async function run() {
  await connectDb(process.env.DATABASE_URL);

  for (const song of seedSongs) {
    await Song.updateOne({ songId: song.songId }, { $set: song }, { upsert: true });
  }

  console.log(`Seed complete: ${seedSongs.length} songs upserted.`);
  process.exit(0);
}

run().catch((error) => {
  console.error("Seed failed", error.message);
  process.exit(1);
});
