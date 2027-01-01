const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const db = require("./helpers/db");

describe("GET /api/health", () => {
  // State transition: ready (DB connected) -> not ready (DB disconnected)
  describe("when MongoDB is connected", () => {
    beforeAll(db.connect);
    afterAll(db.disconnect);

    test("returns 200 with db up", async () => {
      const res = await request(app).get("/api/health");

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.db).toBe("up");
      expect(typeof res.body.uptime).toBe("number");
    });
  });

  describe("when MongoDB is not connected", () => {
    test("returns 503 with db down", async () => {
      expect(mongoose.connection.readyState).not.toBe(1);

      const res = await request(app).get("/api/health");

      expect(res.statusCode).toBe(503);
      expect(res.body.status).toBe("unavailable");
      expect(res.body.db).toBe("down");
    });
  });

  test("unknown route /api returns 404 (no route defined at /api)", async () => {
    const res = await request(app).get("/api");

    expect(res.statusCode).toBe(404);
  });
});
