const errorHandler = (err, req, res, next) => {
  // Client errors raised by Express (bad JSON = 400, body too large = 413)
  // keep their status; everything else is a server error.
  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error("❌ Error:", err.stack);
  }

  res.status(status).json({
    // Do not leak internal details of server errors in production
    message:
      status >= 500 && process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message || "Internal Server Error",
  });
};

module.exports = errorHandler;
