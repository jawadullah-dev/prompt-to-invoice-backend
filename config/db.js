import dns from "node:dns";
import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/PromptToInvoice";

let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  try {
    if (MONGODB_URI.startsWith("mongodb+srv://")) {
      const servers = dns.getServers();
      const onlyLoopback =
        servers.length > 0 &&
        servers.every((s) => s === "127.0.0.1" || s === "::1");
      if (onlyLoopback) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
      }
    }

    cachedPromise = mongoose.connect(MONGODB_URI);
    await cachedPromise;
    console.log("DB CONNECTED");
    return mongoose.connection;
  } catch (err) {
    cachedPromise = null;
    console.error("DB connection failed:", err.message);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw err;
  }
};
