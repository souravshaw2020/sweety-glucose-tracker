import { describe, test, expect, beforeAll, afterAll } from "@jest/globals";

import request from "supertest";
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

import app from "../src/app.js";
import prisma from "../src/config/database.js";

const testUser = {
  name: "Test User",
  email: `test-${randomUUID()}@example.com`,
  password: "Test@12345",
};

const databaseName = new URL(process.env.DATABASE_URL).pathname;

if (process.env.NODE_ENV !== "test" || databaseName !== "/sweety_test_db") {
  throw new Error("Authentication tests require sweety_test_db.");
}

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.user.deleteMany({
    where: {
      email: testUser.email,
    },
  });

  await prisma.$disconnect();
});

describe("Authentication API", () => {
  test("should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(response.statusCode).toBe(201);

    expect(response.body.success).toBe(true);

    expect(response.body.data.user.email).toBe(testUser.email);

    expect(response.body.data.user).not.toHaveProperty("password");

    expect(response.headers["set-cookie"]).toBeDefined();

    const storedUser = await prisma.user.findUnique({
      where: {
        email: testUser.email,
      },
    });

    expect(storedUser.password).not.toBe(testUser.password);

    const matches = await bcrypt.compare(
      testUser.password,
      storedUser.password,
    );

    expect(matches).toBe(true);
  });

  test("should reject duplicate email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(response.statusCode).toBe(409);

    expect(response.body.success).toBe(false);
  });

  test("should reject invalid registration data", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "invalid-email",
      password: "123",
    });

    expect(response.statusCode).toBe(400);

    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  test("should login with valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(response.statusCode).toBe(200);

    expect(response.body.success).toBe(true);

    expect(response.headers["set-cookie"]).toBeDefined();
  });

  test("should reject incorrect password", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: "IncorrectPassword123",
    });

    expect(response.statusCode).toBe(401);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.statusCode).toBe(401);
  });

  test("should return authenticated user profile", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      })
      .expect(200);

    const response = await agent.get("/api/auth/me");

    expect(response.statusCode).toBe(200);

    expect(response.body.data.user.email).toBe(testUser.email);
  });

  test("should logout and clear cookie", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      })
      .expect(200);

    await agent.post("/api/auth/logout").send({}).expect(200);

    const response = await agent.get("/api/auth/me");

    expect(response.statusCode).toBe(401);
  });
});
