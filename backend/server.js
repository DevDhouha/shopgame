const mongoose = require("mongoose");
require("dotenv").config();

const app = require("./app");

// ─── Connect to MongoDB + Start server ───────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Graceful shutdown: on SIGTERM (docker stop) / SIGINT (Ctrl+C) stop accepting
// new connections, let running requests finish, close the DB, then exit.
function registerShutdown(server) {
  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    console.log(`${signal} received, shutting down...`);
    // Safety net: exit before Docker's SIGKILL (default 10 s grace period)
    setTimeout(() => {
      console.error("Shutdown timed out, forcing exit");
      process.exit(1);
    }, 8000).unref();
    server.close(async () => {
      await mongoose.connection.close();
      console.log("Closed cleanly");
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    const server = app.listen(PORT, () =>
      console.log(`🚀 Server running on port ${PORT}`)
    );
    registerShutdown(server);
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });
