// Server/src/app.js
// Must be the first import: imports run before the code below them, and some
// modules (e.g. jwtMiddleware) read process.env when they are loaded
import "dotenv/config";
import express, { json, urlencoded } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Local .env is loaded by the first import; also try the parent directory
dotenv.config({ path: "../.env" });

import { serveWebsite, websiteFallback } from "./lib/website.js";
import { connectDB } from "./lib/db.js";
import mainRoutes from "./routes/mainRoutes.js";
import { scheduleArchiveJob } from "./jobs/archiveJob.js";
import { scheduleOrderExpiryJob } from "./jobs/orderExpiryJob.js";

const app = express();
// Behind the host's proxy: use the client IP from X-Forwarded-For (one hop) for rate limiting
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;

// Allowed origins for CORS
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:8081",
  "http://localhost:8082",
].filter(Boolean);

// Rate limiting. The minimart kiosk is one IP shared by every resident, and
// order pages refresh every 30 s, so the general limit must be generous.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: {
    error: {
      message: "Too many requests from this IP, please try again later.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter limit on login attempts to slow down password guessing
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    error: {
      message: "Too many login attempts. Please wait a few minutes and try again.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware — cors MUST come before helmet
app.use(cors());
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      // The website's pages start with small inline scripts
      "script-src": ["'self'", "'unsafe-inline'"],
      // Product pictures are links, uploads or pasted-in image data
      "img-src": ["'self'", "data:", "blob:", "https:"],
      // The screensaver page reads the chosen photo as image data to upload it
      "connect-src": ["'self'", "data:"],
      // The home's network may not have https
      "upgrade-insecure-requests": null,
    },
  },
}));
app.use(compression());
app.use(morgan("combined"));
serveWebsite(app); // before the limiter: page files are not API requests
app.use(limiter);
app.use("/api/authentication/login", loginLimiter);
app.use(json({ limit: "10mb" }));
app.use(urlencoded({ extended: true, limit: "10mb" }));

// Static files for images
app.use("/uploads", express.static("uploads"));

// API Routes
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is running",
    status: "OK",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

app.get("/api/", (req, res) => {
  res.status(200).json({
    message: "Server is running",
    status: "OK",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

app.use("/api", mainRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: "connected",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  // Prisma error handling
  if (err.code === "P2002") {
    return res.status(409).json({
      error: {
        message: "A record with this information already exists.",
        code: "DUPLICATE_ENTRY",
      },
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      error: {
        message: "Record not found.",
        code: "NOT_FOUND",
      },
    });
  }

  if (err.code === "P2003") {
    return res.status(400).json({
      error: {
        message: "Invalid reference to related record.",
        code: "FOREIGN_KEY_CONSTRAINT",
      },
    });
  }

  res.status(err.status || 500).json({
    error: {
      message: err.message || "Internal Server Error",
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    },
  });
});

websiteFallback(app);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    error: {
      message: "Route not found",
      path: req.originalUrl,
      method: req.method,
    },
  });
});

// Database connection and server start
const startServer = async () => {
  try {
    await connectDB();

    // Schedule background jobs
    scheduleArchiveJob();
    scheduleOrderExpiryJob();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`API Base URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
