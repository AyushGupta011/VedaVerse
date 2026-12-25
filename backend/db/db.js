import mongoose from "mongoose";
import { seedAstrologers } from "../data/astrologersData.js";
import Astrologer from "../models/Astrologer.js";
// import dotenv from "dotenv";
// dotenv.config();
const connectDb = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(`MongoDB connected: ${conn.connection.host}`);

    // Seed only if collection is empty
    const count = await Astrologer.countDocuments();
    if (count === 0) {
      console.log("Seeding astrologers...");
      await seedAstrologers();
    } else {
      console.log(`Astrologers already exist (${count}). Skipping seeding.`);
    }
    return conn;
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
};

export default connectDb;
