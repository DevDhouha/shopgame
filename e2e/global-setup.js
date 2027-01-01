// Runs ONCE before all tests: log in through the API and save the session.
// This keeps the number of real logins low (the API limits login attempts).
const fs = require("fs");
const path = require("path");
const { adminCredentials } = require("./helpers/env");
const { login } = require("./helpers/api");

module.exports = async (config) => {
  const { username, password } = adminCredentials();
  if (!password) {
    throw new Error(
      "Admin password not found. Set ADMIN_PASSWORD in the root .env " +
        "(or E2E_ADMIN_PASSWORD in your terminal)."
    );
  }

  const res = await login(username, password);
  if (res.status === 429) {
    throw new Error(
      "Login is rate-limited (too many attempts). Wait 15 minutes, or set " +
        "LOGIN_RATE_LIMIT_MAX=100 in the root .env and run: docker-compose up -d backend"
    );
  }
  // The login tests need 2 more logins (wrong password + correct password).
  if (res.rateLimitRemaining < 3) {
    throw new Error(
      `Only ${res.rateLimitRemaining} login attempts left before the limiter blocks you, ` +
        "so the login tests would fail. Wait for the 15-minute window to reset, or raise " +
        "LOGIN_RATE_LIMIT_MAX in the root .env and run: docker-compose up -d backend"
    );
  }
  if (res.status !== 200) {
    throw new Error(
      `Admin login failed (HTTP ${res.status}). Is the stack running and the admin seeded?`
    );
  }

  const dir = path.join(__dirname, ".auth");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "token.txt"), res.data.token);

  // storageState = what the browser remembers (the React app reads
  // localStorage.adminToken), so tests can start already logged in.
  const baseURL = config.projects[0].use.baseURL;
  fs.writeFileSync(
    path.join(dir, "admin.json"),
    JSON.stringify({
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL).origin,
          localStorage: [{ name: "adminToken", value: res.data.token }],
        },
      ],
    })
  );
};
