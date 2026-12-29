import mongoose from "mongoose";
import { env } from "./env.js";

let pendingConnection: Promise<typeof mongoose> | null = null;
let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("disconnected", () => {
    console.warn("[MongoDB] Connection disconnected.");
  });

  mongoose.connection.on("error", (err) => {
    console.error("[MongoDB] Connection error:", err instanceof Error ? err.message : err);
  });
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectToDatabase(overrideUri?: string): Promise<typeof mongoose> {
  const uri = (overrideUri || env.MONGODB_URI || "").trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (pendingConnection) {
    return pendingConnection;
  }

  registerConnectionListeners();
  mongoose.set("strictQuery", true);

  pendingConnection = (async () => {
    try {
      await mongoose.connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 20000,
        ...(uri.startsWith("mongodb+srv://") ? { family: 4 } : {}),
      });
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
}
