// Talking to the API directly is MUCH faster than clicking through the UI.
// Rule: use the API to prepare and clean up data, use the UI only for what you test.
const fs = require("fs");
const path = require("path");
const { API_URL } = require("./env");

const TOKEN_FILE = path.join(__dirname, "..", ".auth", "token.txt");
const readToken = () => fs.readFileSync(TOKEN_FILE, "utf8");

async function call(method, url, { body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers.Authorization = `Bearer ${readToken()}`;
  const res = await fetch(`${API_URL()}${url}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return {
    status: res.status,
    data: text ? JSON.parse(text) : null,
    // login attempts left in the current window (sent by the rate limiter)
    rateLimitRemaining: Number(res.headers.get("ratelimit-remaining")),
  };
}

// Unique name per run, so tests never collide with real data
const unique = (prefix) => `${prefix}-${Date.now().toString(36)}`;

const login = (username, password) =>
  call("POST", "/auth/login", { body: { username, password } });

const getPlatforms = async () => (await call("GET", "/platforms")).data;
const getCategories = async () => (await call("GET", "/categories")).data;

const createGame = (game) => call("POST", "/games", { body: game, auth: true });

async function deleteGamesByTitle(title) {
  const { data: games } = await call("GET", "/games");
  for (const g of games.filter((x) => x.title === title)) {
    await call("DELETE", `/games/${g._id}`, { auth: true });
  }
}

async function deleteContactsByEmail(email) {
  const { data: contacts } = await call("GET", "/contact", { auth: true });
  for (const c of contacts.filter((x) => x.email === email.toLowerCase())) {
    await call("DELETE", `/contact/${c._id}`, { auth: true });
  }
}

module.exports = {
  unique,
  login,
  getPlatforms,
  getCategories,
  createGame,
  deleteGamesByTitle,
  deleteContactsByEmail,
};
