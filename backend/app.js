const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { createLoginLimiter } = require("./middleware/rateLimit");

const app = express();

// Behind nginx: trust ONE proxy hop so req.ip is the real client address
// (needed for per-IP rate limiting).
app.set("trust proxy", 1);

// ─── Security middleware ─────────────────────────
// Security headers (X-Content-Type-Options, X-Frame-Options, HSTS, ...)
app.use(helmet());

// CORS: only the listed origins may call the API from a browser.
// Override with CORS_ORIGIN=https://a.com,https://b.com
const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  "http://localhost:3000,http://localhost:3001,http://localhost"
)
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header = not a browser (curl, server-to-server, same-origin)
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(null, false); // no CORS headers -> browser blocks the response
    },
  })
);

// Small body limit: nobody needs to send 100 KB of JSON to this API
app.use(express.json({ limit: "10kb" }));

// ─── Routes ──────────────────────────────────────
// Login brute-force protection (disabled under Jest: tests log in many times)
if (process.env.NODE_ENV !== "test") {
  app.use("/api/auth/login", createLoginLimiter());
}

app.use("/api/auth",       require("./routes/auth"));
app.use("/api/games",      require("./routes/games"));
app.use("/api/reviews",    require("./routes/reviews"));
app.use("/api/contact",    require("./routes/contact"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/platforms",  require("./routes/platforms"));
app.use("/api/stats",      require("./routes/stats"));

// ─── Health check ────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ShopGame API is running 🎮" });
});

// ─── Error handler ───────────────────────────────
app.use(require("./middleware/errorHandler"));

module.exports = app;
