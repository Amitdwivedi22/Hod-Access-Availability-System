import mongoose from "mongoose";
import { MongoMemoryServer } from 'mongodb-memory-server';

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured in the environment");
  }

  try {
    const connection = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000, // Shortened to fall back faster
    });
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.warn(`Local MongoDB connection failed: ${error.message}. Starting in-memory fallback...`);

    try {
      const mongoServer = await MongoMemoryServer.create();
      const fallbackUri = mongoServer.getUri();

      const connection = await mongoose.connect(fallbackUri);
      console.log(`✅ MongoDB Memory Server connected fallback: ${connection.connection.host}`);
      return connection;
    } catch (fallbackError) {
      console.error("Failed to start MongoDB Memory Server:", fallbackError);
      throw fallbackError;
    }
  }
};

export default connectDB;
