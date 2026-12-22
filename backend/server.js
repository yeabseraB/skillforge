require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const projectRoutes = require("./routes/projectRoutes");
const profileRoutes = require("./routes/profileRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");

const PORT = process.env.PORT || 5000;

const app = express();

// Allow the Vite dev server on localhost OR 127.0.0.1, on any port
// (Vite moves to 5174, 5175... if 5173 is busy), plus an optional CLIENT_ORIGIN.
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const extraOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",").map((o) => o.trim()).filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        // no Origin header = curl/Postman/same-origin, allow
        if (!origin || LOCAL_ORIGIN.test(origin) || extraOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Until MongoDB is connected every data route would fail with a vague
// "Server error". Answer with a clear 503 instead (health check stays open).
app.use("/api", (req, res, next) => {
  if (req.path === "/health" || mongoose.connection.readyState === 1) return next();
  res.status(503).json({
    success: false,
    message:
      "The database is not connected yet. Check the backend terminal for the MongoDB error, then try again.",
  });
});


// API routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/assessment", assessmentRoutes);
app.get("/", (req, res) => {
  res.send("SkillForge API is running");
});

app.get("/api/health", (req, res) => {
  res.json({
    message: "SkillForge backend is running",
    database: mongoose.connection.readyState === 1 ? "connected" : "not connected",
  });
});

// 404 for unknown API routes (JSON, not HTML)
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler: turns AppError / thrown errors into JSON,
// so the frontend sees e.g. "Not authorized. No token provided." instead of a bare 401.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Server error" : err.message,
  });
});

// Listen FIRST so the API is always reachable, then connect to MongoDB.
// Previously a failed DB connection called process.exit(1), which killed the
// server before it ever listened -> the browser saw "Cannot reach the API".
function connectionHint(error) {
  const msg = `${error.code || ""} ${error.message || ""}`;
  if (/querySrv|ENOTFOUND|ECONNREFUSED/i.test(msg) && /srv/i.test(msg)) {
    return "DNS could not resolve the Atlas address. Set USE_PUBLIC_DNS=true in backend/.env, or use the non-SRV (mongodb://) connection string from Atlas.";
  }
  if (/bad auth|authentication failed/i.test(msg)) {
    return "Wrong database username or password in Mongo_URI (URL-encode special characters in the password).";
  }
  if (/Server selection timed out|ReplicaSetNoPrimary|whitelist|allow.?list/i.test(msg)) {
    return "Atlas is not accepting this machine. In Atlas go to Network Access and add your current IP address; also check the cluster is not paused.";
  }
  return "Check your internet connection and the Mongo_URI value in backend/.env.";
}

async function connectWithRetry(delayMs = 5000) {
  for (;;) {
    try {
      await connectDB();
      return;
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      console.error(`  -> ${connectionHint(error)}`);
      console.error(`  Retrying in ${delayMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

app.listen(PORT, "0.0.0.0", (err) => {
  // Express 5 hands listen errors (e.g. port already in use) to this callback
  // instead of throwing, so check it or we'd falsely report success.
  if (err) {
    if (err.code === "EADDRINUSE") {
      console.error(`\nPort ${PORT} is already in use by another process (probably an old copy of this server).`);
      console.error(`Windows: netstat -ano | findstr :${PORT}   then   taskkill /PID <pid> /F\n`);
    } else {
      console.error("Failed to start server:", err);
    }
    process.exit(1);
  }
  console.log(`Server running on port ${PORT}`);
  connectWithRetry();
});

// Log (instead of silently dying) anything that slips through, so the cause is visible.
process.on("unhandledRejection", (reason) => console.error("Unhandled rejection:", reason));
process.on("uncaughtException", (error) => console.error("Uncaught exception:", error));