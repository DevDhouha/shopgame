const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const Game = require("../models/Game");
const db = require("./helpers/db");

beforeAll(db.connect);
afterAll(db.disconnect);
beforeEach(db.clear);

const validGame = {
  title: "Zelda",
  description: "Adventure",
  genre: "RPG",
  price: 59.99,
  platform: "PC",
};
const token = () =>
  jwt.sign({ id: "1", username: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

// Decision table on protected routes
describe("POST /api/games - authorization", () => {
  test("no token -> 401", async () => {
    const res = await request(app).post("/api/games").send(validGame);
    expect(res.statusCode).toBe(401);
  });

  test("invalid token -> 401", async () => {
    const res = await request(app)
      .post("/api/games")
      .set("Authorization", "Bearer nope")
      .send(validGame);
    expect(res.statusCode).toBe(401);
  });

  test("valid token -> 201", async () => {
    const res = await request(app)
      .post("/api/games")
      .set("Authorization", `Bearer ${token()}`)
      .send(validGame);
    expect(res.statusCode).toBe(201);
  });
});

describe("DELETE /api/games/:id - authorization", () => {
  test("no token -> 401 and the game is NOT deleted", async () => {
    const game = await Game.create(validGame);

    const res = await request(app).delete(`/api/games/${game._id}`);

    expect(res.statusCode).toBe(401);
    expect(await Game.countDocuments()).toBe(1);
  });
});

// EP on platform (enum, no BVA: categories are not ordered)
describe("POST /api/games - platform partitions", () => {
  const create = (platform) =>
    request(app)
      .post("/api/games")
      .set("Authorization", `Bearer ${token()}`)
      .send({ ...validGame, platform });

  test.each(["PC", "PS5", "Xbox", "Mobile"])("%s is accepted", async (p) => {
    expect((await create(p)).statusCode).toBe(201);
  });

  test.each(["Switch", "pc"])("%s is rejected", async (p) => {
    expect((await create(p)).statusCode).toBe(400);
  });

  test("omitted platform defaults to PC", async () => {
    const { platform, ...noPlatform } = validGame;
    const res = await request(app)
      .post("/api/games")
      .set("Authorization", `Bearer ${token()}`)
      .send(noPlatform);

    expect(res.body.platform).toBe("PC");
  });
});

// BVA on price (no min in the schema -> known bug)
describe("POST /api/games - price boundaries", () => {
  const create = (price) =>
    request(app)
      .post("/api/games")
      .set("Authorization", `Bearer ${token()}`)
      .send({ ...validGame, price });

  test.each([0, 0.01, 59.99])("price %p is accepted", async (price) => {
    expect((await create(price)).statusCode).toBe(201);
  });

  test("non-numeric price is rejected", async () => {
    expect((await create("abc")).statusCode).toBe(400);
  });

  // Known bug: negative price is accepted. Remove ".failing" after adding min: 0.
  test.failing("negative price is rejected", async () => {
    expect((await create(-10)).statusCode).toBe(400);
  });
});
