import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI || "";

async function start() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log("MongoDB connected.");
    } catch (err) {
      console.error("Failed to connect to MongoDB:", err.message);
      process.exit(1);
    }
  } else {
    console.warn("MONGODB_URI is not set. Database-backed routes will return 503 until configured.");
  }

  app.listen(PORT, () => {
    console.log(`Enso Curates API listening on http://localhost:${PORT}`);
  });
}

start();
