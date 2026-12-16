import prisma from "./config/database.js";

import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import readingRoutes from "./routes/reading.routes.js";
import reportRoutes from "./routes/report.routes.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Request body parser
app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  }),
);

// Cookie parser
app.use(cookieParser());

// Prevent caching private API responses
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

// Require JSON for state-changing API requests
app.use("/api", (req, res, next) => {
  const writeMethods = ["POST", "PUT", "PATCH", "DELETE"];

  if (writeMethods.includes(req.method)) {
    const origin = req.get("Origin");

    if (origin && origin !== process.env.CLIENT_URL) {
      return res.status(403).json({
        success: false,
        message: "Request origin is not allowed.",
      });
    }

    if (req.method !== "DELETE" && !req.is("application/json")) {
      return res.status(415).json({
        success: false,
        message: "Content-Type must be application/json.",
      });
    }
  }

  next();
});

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Sweety API",
  });
});

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,

      message: "Sweety API is healthy.",

      database: "connected",

      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      success: false,

      message: "Database is unavailable.",

      database: "disconnected",

      timestamp: new Date().toISOString(),
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Reading routes
app.use("/api/readings", readingRoutes);

// Report routes
app.use("/api/reports", reportRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
