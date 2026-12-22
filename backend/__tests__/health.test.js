const request = require("supertest");
const app = require("../app");

describe("GET /api/health", () => {
  test("returns 200 and a status message", async () => {
    const res = await request(app).get("/api/health");

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toMatch(/running/i);
  });

  test("unknown route /api returns 404 (no route defined at /api)", async () => {
    const res = await request(app).get("/api");

    expect(res.statusCode).toBe(404);
  });
});
