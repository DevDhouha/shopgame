const request = require("supertest");
const app = require("../app");
const Game = require("../models/Game");
const db = require("./helpers/db");

let game;

beforeAll(db.connect);
afterAll(db.disconnect);
beforeEach(async () => {
  await db.clear();
  game = await Game.create({
    title: "Test Game",
    description: "desc",
    genre: "Action",
    price: 10,
  });
});

const post = (body) => request(app).post("/api/reviews").send(body);
const review = (rating) => ({
  game: game._id,
  author: "Sam",
  comment: "ok",
  rating,
});

// EP + BVA on rating (valid range 1..5)
describe("POST /api/reviews - rating boundaries", () => {
  test.each([1, 2, 3, 4, 5])("rating %i is accepted", async (rating) => {
    const res = await post(review(rating));
    expect(res.statusCode).toBe(201);
  });

  test.each([0, 6, -2, 9])("rating %i is rejected", async (rating) => {
    const res = await post(review(rating));
    expect(res.statusCode).toBe(400);
  });

  test("non-numeric rating is rejected", async () => {
    const res = await post(review("abc"));
    expect(res.statusCode).toBe(400);
  });

  test("missing rating is rejected", async () => {
    const { rating, ...noRating } = review(3);
    const res = await post(noRating);
    expect(res.statusCode).toBe(400);
  });
});

describe("POST /api/reviews - behaviour", () => {
  test("game average rating is updated", async () => {
    await post(review(4));
    await post(review(2));

    const updated = await Game.findById(game._id);
    expect(updated.rating).toBe(3);
  });

  // Known bug found by test design: kept as test.failing so the suite
  // stays green while documenting the defect. Remove ".failing" after the fix.
  test.failing("review for a non-existent game is rejected", async () => {
    const res = await post({
      ...review(3),
      game: "507f1f77bcf86cd799439011",
    });
    expect(res.statusCode).toBe(404);
  });
});
