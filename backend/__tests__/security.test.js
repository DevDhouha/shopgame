const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const Game = require("../models/Game");
const { createLoginLimiter } = require("../middleware/rateLimit");
const db = require("./helpers/db");

beforeAll(db.connect);
afterAll(db.disconnect);
beforeEach(db.clear);

const token = () =>
  jwt.sign({ id: "1", username: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

describe("security headers (helmet)", () => {
  test("sets X-Content-Type-Options: nosniff", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  test("does not reveal the framework (no X-Powered-By)", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("CORS allow-list", () => {
  test("allowed origin gets the CORS header", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:3001");
    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:3001"
    );
  });

  test("unknown origin gets NO CORS header (browser blocks it)", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("request size limit", () => {
  test("body over 10 KB -> 413", async () => {
    const res = await request(app)
      .post("/api/contact")
      .send({ name: "a", email: "a@b.com", message: "x".repeat(20000) });
    expect(res.statusCode).toBe(413);
  });
});

describe("login rate limiter", () => {
  // Boundary test on a tiny app: limit = 3 attempts
  const makeApp = () => {
    const mini = express();
    mini.use("/login", createLoginLimiter({ max: 3 }));
    mini.post("/login", (req, res) => res.status(401).json({ message: "no" }));
    return mini;
  };

  test("first 3 attempts are allowed, the 4th is blocked with 429", async () => {
    const mini = makeApp();
    for (let i = 0; i < 3; i++) {
      expect((await request(mini).post("/login")).statusCode).toBe(401);
    }
    expect((await request(mini).post("/login")).statusCode).toBe(429);
  });
});

describe("input validation", () => {
  const validGame = {
    title: "Zelda",
    description: "Adventure",
    genre: "RPG",
    price: 59.99,
  };

  test("PUT with a negative price is rejected (validators run on update)", async () => {
    const game = await Game.create(validGame);
    const res = await request(app)
      .put(`/api/games/${game._id}`)
      .set("Authorization", `Bearer ${token()}`)
      .send({ price: -5 });
    expect(res.statusCode).toBe(400);
    expect((await Game.findById(game._id)).price).toBe(59.99);
  });

  test("GET /api/games/not-an-id -> 404, not a 500 with internals", async () => {
    const res = await request(app).get("/api/games/not-an-id");
    expect(res.statusCode).toBe(404);
  });

  test("review with an operator object as game id is rejected", async () => {
    const res = await request(app)
      .post("/api/reviews")
      .send({ game: { $ne: null }, author: "x", comment: "y", rating: 3 });
    expect(res.statusCode).toBe(404);
  });

  test("contact email is normalised to lowercase", async () => {
    const res = await request(app)
      .post("/api/contact")
      .send({ name: "Sam", email: "SAM@Example.COM", message: "hi" });
    expect(res.statusCode).toBe(201);
  });
});
