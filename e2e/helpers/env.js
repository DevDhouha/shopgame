const path = require("path");

// Read settings from the root .env (ADMIN_USERNAME / ADMIN_PASSWORD) so you
// don't have to type them. Real environment variables always win.
function loadEnv() {
  try {
    process.loadEnvFile(path.join(__dirname, "..", "..", ".env"));
  } catch {
    /* no .env file: rely on real environment variables */
  }
}

function adminCredentials() {
  const username = process.env.E2E_ADMIN_USERNAME || process.env.ADMIN_USERNAME || "admin";
  const password = process.env.E2E_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
  return { username, password };
}

const API_URL = () => process.env.E2E_API_URL || "http://localhost:5000/api";

module.exports = { loadEnv, adminCredentials, API_URL };
