const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const Admin = require("../models/Admin");
const db = require("./helpers/db");

beforeAll(db.connect);
afterAll(db.disconnect);
beforeEach(async () => {
  await db.clear();
  await Admin.create({ username: "admin", password: "correct-password" });
});

// Decision table: username exists? x password correct?
describe("POST /api/auth/login (decision table)", () => {
  test("rule 1: valid username + valid password -> 200 + token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "correct-password" });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.admin.username).toBe("admin");
  });

  test("rule 2: valid username + wrong password -> 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "wrong" });

    expect(res.statusCode).toBe(401);
  });

  test("rule 3: unknown username -> 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "ghost", password: "whatever" });

    expect(res.statusCode).toBe(401);
  });

  test("rules 2 and 3 give the same message (no username enumeration)", async () => {
    const wrongPass = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "wrong" });
    const wrongUser = await request(app)
      .post("/api/auth/login")
      .send({ username: "ghost", password: "wrong" });

    expect(wrongPass.body.message).toBe(wrongUser.body.message);
  });

  test("NoSQL injection in username is rejected", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: { $ne: null }, password: "correct-password" });

    expect(res.statusCode).not.toBe(200);
  });
});

// Decision table on the token: sent? valid? expired?
describe("GET /api/auth/me (token cases)", () => {
  const sign = (opts = {}, secret = "test-secret") =>
    jwt.sign({ id: "1", username: "admin" }, secret, opts);

  test("no header -> 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });

  test("garbage token -> 401", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer abc");
    expect(res.statusCode).toBe(401);
  });

  test("token signed with another secret -> 401", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${sign({}, "other-secret")}`);
    expect(res.statusCode).toBe(401);
  });

  test("expired token -> 401", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${sign({ expiresIn: -10 })}`);
    expect(res.statusCode).toBe(401);
  });

  test("valid token -> 200", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${sign({ expiresIn: "1h" })}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.admin.username).toBe("admin");
  });
});
