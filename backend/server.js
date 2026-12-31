import "dotenv/config";
import path from "node:path";

import express from "express";
import helmet from "helmet";
import cors from "cors";
import mongoose from "mongoose";
import { clerkMiddleware } from "@clerk/express";

import sanitizeRequest from "./middleware/sanitize.js";
import { globalRateLimiter } from "./middleware/rateLimit.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { connectDatabase } from "./config/db.js";
import { sendSuccess } from "./utils/response.js";

// Import models to register all Mongoose schemas before routes are used
import "./models/User.js";
import "./models/SiteConfig.js";
import "./models/Project.js";
import "./models/Certificate.js";
import "./models/Experience.js";
import "./models/Blog.js";
import "./models/Resume.js";
import "./models/ApprovalRequest.js";
import "./models/ActivityLog.js";

import publicRoutes from "./routes/publicRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);

// Allowed CORS origins
const configuredOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set(configuredOrigins);
if (process.env.NODE_ENV !== "production") {
  allowedOrigins.add("http://localhost:5173");
} else {
  // Ensure production frontend is always allowed as a fallback
  allowedOrigins.add("https://mh56-portfolio.vercel.app");
}

// Security & parsing middleware
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized)) return callback(null, true);
      return callback(null, false); // Explicitly reject without throwing
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Express 5-safe deep sanitizer (replaces req.query via Object.defineProperty)
app.use(sanitizeRequest);

// Global rate limiter
app.use(globalRateLimiter);

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

// Public health endpoint (attempts lazy DB connect so cold starts report live status)
app.get("/api/health", async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDatabase();
    }
  } catch (_err) {
    // Keep health responsive even if MongoDB is temporarily unreachable
  }

  return sendSuccess(res, {
    status: "ok",
    service: "mh-portfolio-backend",
    uptimeSeconds: Math.round(process.uptime()),
    database: DB_STATES[mongoose.connection.readyState] || "unknown",
  });
});

// Ensure MongoDB connection on serverless cold starts for API routes
app.use("/api", async (_req, _res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDatabase();
    }
    return next();
  } catch (err) {
    return next(err);
  }
});

// Public portfolio, resume, contact, and cron routes
app.use("/api", publicRoutes);

// Authenticated admin & owner routes (Clerk JWT + live MongoDB Users check)
app.use("/api/admin", clerkMiddleware(), adminRoutes);

// 404 & centralized error handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

// Run only when invoked directly (`node server.js`), not under Vercel
if (path.basename(process.argv[1] || "") === "server.js") {
  connectDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`MH Portfolio backend listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start backend:", err.message);
      process.exit(1);
    });
}