import mongoose from "mongoose";
import { env } from "./env.js";

let isConnected = false;
let pendingConnection: Promise<typeof mongoose> | null = null;

export async function connectToDatabase(overrideUri?: string): Promise<typeof mongoose> {
  const uri = overrideUri || env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (pendingConnection) {
    return pendingConnection;
  }

  mongoose.set("strictQuery", true);
  pendingConnection = (async () => {
    try {
      await mongoose.connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
        ...(uri.startsWith("mongodb+srv://") ? { family: 4 } : {}),
      });
      isConnected = true;
      return mongoose;
    } finally {
      pendingConnection = null;
    }
  })();

  return pendingConnection;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  isConnected = false;
}
