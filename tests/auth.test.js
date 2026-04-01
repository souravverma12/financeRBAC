const request = require("supertest");
const mongoose = require("mongoose");
const { app, server } = require("../src/index");

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/finance_test");
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  server.close();
});

describe("Auth Routes", () => {
  let token;
  const testUser = { name: "Test Admin", email: "admin@test.com", password: "password123", role: "admin" };

  test("POST /api/auth/register - should register a user", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test("POST /api/auth/register - should reject duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/auth/register - should reject invalid input", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "bad", password: "123" });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  test("POST /api/auth/login - should login successfully", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
    token = res.body.data.token;
  });

  test("POST /api/auth/login - should reject wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "wrongpassword" });
    expect(res.statusCode).toBe(401);
  });

  test("GET /api/auth/me - should return current user", async () => {
    const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe(testUser.email);
  });

  test("GET /api/auth/me - should reject unauthenticated request", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });
});
