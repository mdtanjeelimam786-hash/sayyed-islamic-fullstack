import mongoose from "mongoose";

let usingMongo = false;

export function isMongoMode() {
  return usingMongo && mongoose.connection.readyState === 1;
}

export async function connectDatabase() {
  const uri = (process.env.MONGODB_URI || "").trim();
  const isPlaceholder = !uri || uri.includes("YOUR_USER") || uri.includes("YOUR_PASSWORD") || uri.includes("YOUR_CLUSTER");

  if (!isPlaceholder) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      usingMongo = true;
      console.log("[SAYYED ISLAMIC] Connected to MongoDB.");
      return "mongodb";
    } catch (err) {
      if (process.env.NODE_ENV === "production") {
        throw err;
      }
      console.warn(`[SAYYED ISLAMIC] MongoDB unreachable (${err.message}). Falling back to local dev store.`);
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI must be configured in production.");
  } else {
    console.warn("[SAYYED ISLAMIC] MONGODB_URI not configured; running with local dev store (server/.dev-db.json).");
  }

  usingMongo = false;
  return "local-dev";
}
