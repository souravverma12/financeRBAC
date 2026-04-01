const request = require("supertest");
const mongoose = require("mongoose");
const { app, server } = require("../src/index");

let adminToken, analystToken, viewerToken, recordId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/finance_records_test");

  // Register and login 3 different role users
  await request(app).post("/api/auth/register").send({
    name: "Admin User", email: "admin@rec.com", password: "password123", role: "admin",
  });
  await request(app).post("/api/auth/register").send({
    name: "Analyst User", email: "analyst@rec.com", password: "password123", role: "analyst",
  });
  await request(app).post("/api/auth/register").send({
    name: "Viewer User", email: "viewer@rec.com", password: "password123", role: "viewer",
  });

  const adminRes = await request(app).post("/api/auth/login").send({ email: "admin@rec.com", password: "password123" });
  const analystRes = await request(app).post("/api/auth/login").send({ email: "analyst@rec.com", password: "password123" });
  const viewerRes = await request(app).post("/api/auth/login").send({ email: "viewer@rec.com", password: "password123" });

  adminToken = adminRes.body.data.token;
  analystToken = analystRes.body.data.token;
  viewerToken = viewerRes.body.data.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  server.close();
});

describe("Financial Records - Access Control", () => {
  test("Admin can create a record", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ amount: 5000, type: "income", category: "salary", date: "2026-03-01", notes: "March salary" });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.record._id).toBeDefined();
    recordId = res.body.data.record._id;
  });

  test("Analyst CANNOT create a record", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${analystToken}`)
      .send({ amount: 1000, type: "expense", category: "food" });
    expect(res.statusCode).toBe(403);
  });

  test("Viewer CANNOT create a record", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${viewerToken}`)
      .send({ amount: 1000, type: "expense", category: "food" });
    expect(res.statusCode).toBe(403);
  });

  test("Analyst can view all records", async () => {
    const res = await request(app)
      .get("/api/records")
      .set("Authorization", `Bearer ${analystToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.records).toBeDefined();
  });

  test("Viewer CANNOT view records", async () => {
    const res = await request(app)
      .get("/api/records")
      .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.statusCode).toBe(403);
  });

  test("Admin can update a record", async () => {
    const res = await request(app)
      .put(`/api/records/${recordId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ amount: 6000, notes: "Updated salary" });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.record.amount).toBe(6000);
  });

  test("Admin can soft delete a record", async () => {
    const res = await request(app)
      .delete(`/api/records/${recordId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Record deleted successfully.");
  });

  test("Deleted record is not returned in list", async () => {
    const res = await request(app)
      .get("/api/records")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    const found = res.body.data.records.find((r) => r._id === recordId);
    expect(found).toBeUndefined();
  });
});

describe("Financial Records - Validation", () => {
  test("Should reject record with missing amount", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ type: "income", category: "salary" });
    expect(res.statusCode).toBe(400);
  });

  test("Should reject record with invalid type", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ amount: 100, type: "invalid", category: "food" });
    expect(res.statusCode).toBe(400);
  });

  test("Should reject record with negative amount", async () => {
    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ amount: -500, type: "expense", category: "food" });
    expect(res.statusCode).toBe(400);
  });
});

describe("Dashboard - All Roles Can Access", () => {
  test("Viewer can access dashboard summary", async () => {
    const res = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalIncome).toBeDefined();
  });

  test("Analyst can access category totals", async () => {
    const res = await request(app)
      .get("/api/dashboard/categories")
      .set("Authorization", `Bearer ${analystToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("Admin can access weekly trends", async () => {
    const res = await request(app)
      .get("/api/dashboard/trends/weekly")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("Unauthenticated user cannot access dashboard", async () => {
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.statusCode).toBe(401);
  });
});
