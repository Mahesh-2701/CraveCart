const mongoose = require("mongoose");
require("dotenv").config();

let isConnected = false;

const dbconnect = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    if (process.env.NODE_ENV === "production") {
      console.error("CRITICAL: MONGODB_URI environment variable is not set in production.");
    } else {
      console.warn("MONGODB_URI is not set. Operating with local or fallback database access.");
    }
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log("Database Connected successfully to MongoDB");
    return conn;
  } catch (err) {
    console.warn("MongoDB connection warning:", err.message);
    if (process.env.NODE_ENV !== "test") {
      console.warn("Operating with local or fallback database access.");
    }
    return null;
  }
};

module.exports = dbconnect;
