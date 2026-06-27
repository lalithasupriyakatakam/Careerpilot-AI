import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/prisma";

// These tests assume a disposable test database configured via DATABASE_URL.
// Run `npm run prisma:migrate` against a test DB before running `npm test`.

describe("Auth API", () => {
  const testUser = {
    email: `test-${Date.now()}@example.com`,
    password: "SuperSecret123",
    name: "Test User",
  };

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
    await prisma.$disconnect();
  });

  it("registers a new user and returns tokens", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.email).toBe(testUser.email);
  });

  it("rejects duplicate registration", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.status).toBe(409);
  });

  it("logs in with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });

  it("rejects login with wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "wrongpassword" });
    expect(res.status).toBe(401);
  });

  it("rejects access to a protected route without a token", async () => {
    const res = await request(app).get("/api/resumes");
    expect(res.status).toBe(401);
  });
});
