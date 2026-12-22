const request = require("supertest");
const app = require("../app");
const db = require("./helpers/db");

beforeAll(db.connect);
afterAll(db.disconnect);
beforeEach(db.clear);

const valid = { name: "Sam", email: "sam@example.com", message: "Hello" };
const send = (body) => request(app).post("/api/contact").send(body);

describe("POST /api/contact - partitions", () => {
  test("valid message -> 201", async () => {
    expect((await send(valid)).statusCode).toBe(201);
  });

  test.each(["name", "email", "message"])("missing %s -> 400", async (field) => {
    const body = { ...valid };
    delete body[field];
    expect((await send(body)).statusCode).toBe(400);
  });

  test("name with only spaces -> 400 (trim makes it empty)", async () => {
    expect((await send({ ...valid, name: "   " })).statusCode).toBe(400);
  });

  // Known bug: email format is not validated. Remove ".failing" after the fix.
  test.failing("invalid email format is rejected", async () => {
    expect((await send({ ...valid, email: "hello" })).statusCode).toBe(400);
  });
});

describe("GET /api/contact - authorization", () => {
  test("no token -> 401 (messages are private)", async () => {
    expect((await request(app).get("/api/contact")).statusCode).toBe(401);
  });
});
