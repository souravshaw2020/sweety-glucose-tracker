import {
  describe,
  test,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from "@jest/globals";

import request from "supertest";

import { randomUUID } from "node:crypto";

import app from "../src/app.js";

import prisma from "../src/config/database.js";

import { TIME_SLOTS } from "../src/utils/constants.js";

const databaseName = new URL(process.env.DATABASE_URL).pathname;

// Protect the development database
if (process.env.NODE_ENV !== "test" || databaseName !== "/sweety_test_db") {
  throw new Error("Reading tests require sweety_test_db.");
}

const userOne = {
  name: "Patient One",
  email: `patient-one-${randomUUID()}@example.com`,
  password: "Test@12345",
};

const userTwo = {
  name: "Patient Two",
  email: `patient-two-${randomUUID()}@example.com`,
  password: "Test@12345",
};

const sampleReading = {
  date: "2025-01-15",
  slot: "MORNING_FASTING",
  value: 95,
};

const agentOne = request.agent(app);
const agentTwo = request.agent(app);

let userOneId;
let userTwoId;

// Create two test users
beforeAll(async () => {
  await prisma.$connect();

  const firstUser = await agentOne
    .post("/api/auth/register")
    .send(userOne)
    .expect(201);

  userOneId = firstUser.body.data.user.id;

  const secondUser = await agentTwo
    .post("/api/auth/register")
    .send(userTwo)
    .expect(201);

  userTwoId = secondUser.body.data.user.id;
});

// Remove only these test users' readings
beforeEach(async () => {
  await prisma.reading.deleteMany({
    where: {
      userId: {
        in: [userOneId, userTwoId],
      },
    },
  });
});

// Delete test users
afterAll(async () => {
  await prisma.user.deleteMany({
    where: {
      email: {
        in: [userOne.email, userTwo.email],
      },
    },
  });

  await prisma.$disconnect();
});

describe("Glucose Reading API", () => {
  test("should create a reading", async () => {
    const response = await agentOne.post("/api/readings").send(sampleReading);

    expect(response.statusCode).toBe(201);

    expect(response.body.data.reading.value).toBe(95);

    expect(response.body.data.reading.date).toBe(sampleReading.date);
  });

  test("should reject missing glucose value", async () => {
    const response = await agentOne.post("/api/readings").send({
      date: sampleReading.date,
      slot: sampleReading.slot,
    });

    expect(response.statusCode).toBe(400);

    expect(response.body.message).toBe("Please enter a glucose value.");
  });

  test.each([39, 601, 95.5, -1, 0, "100", null, ""])(
    "should reject invalid value %p",
    async (value) => {
      const response = await agentOne.post("/api/readings").send({
        ...sampleReading,
        value,
      });

      expect(response.statusCode).toBe(400);
    },
  );

  test.each([40, 600])("should accept boundary value %p", async (value) => {
    const response = await agentOne.post("/api/readings").send({
      ...sampleReading,
      value,
    });

    expect(response.statusCode).toBe(201);
  });

  test("should reject future dates", async () => {
    const response = await agentOne.post("/api/readings").send({
      ...sampleReading,
      date: "2099-01-01",
    });

    expect(response.statusCode).toBe(400);

    expect(response.body.message).toBe("Date cannot be in the future.");
  });

  test("should reject invalid calendar dates", async () => {
    const response = await agentOne.post("/api/readings").send({
      ...sampleReading,
      date: "2025-02-30",
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject invalid time slots", async () => {
    const response = await agentOne.post("/api/readings").send({
      ...sampleReading,
      slot: "EVENING",
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject duplicate slots", async () => {
    await agentOne.post("/api/readings").send(sampleReading).expect(201);

    const response = await agentOne.post("/api/readings").send(sampleReading);

    expect(response.statusCode).toBe(409);
  });

  test("should reject a fifth reading", async () => {
    for (const slot of TIME_SLOTS) {
      await agentOne
        .post("/api/readings")
        .send({
          ...sampleReading,
          slot,
        })
        .expect(201);
    }

    const response = await agentOne.post("/api/readings").send(sampleReading);

    expect(response.statusCode).toBe(409);

    expect(response.body.message).toBe("You can add only 4 readings per day.");
  });

  test("should fetch all readings", async () => {
    await agentOne.post("/api/readings").send(sampleReading).expect(201);

    const response = await agentOne.get("/api/readings");

    expect(response.statusCode).toBe(200);

    expect(response.body.data.readings).toHaveLength(1);
  });

  test("should update a reading", async () => {
    const created = await agentOne
      .post("/api/readings")
      .send(sampleReading)
      .expect(201);

    const readingId = created.body.data.reading.id;

    const response = await agentOne.put(`/api/readings/${readingId}`).send({
      ...sampleReading,
      value: 110,
    });

    expect(response.statusCode).toBe(200);

    expect(response.body.data.reading.value).toBe(110);
  });

  test("should delete a reading", async () => {
    const created = await agentOne
      .post("/api/readings")
      .send(sampleReading)
      .expect(201);

    const readingId = created.body.data.reading.id;

    await agentOne.delete(`/api/readings/${readingId}`).expect(200);

    await agentOne.get(`/api/readings/${readingId}`).expect(404);
  });

  test("should reject unauthenticated requests", async () => {
    await request(app).get("/api/readings").expect(401);
  });

  test("should isolate readings between users", async () => {
    const created = await agentOne
      .post("/api/readings")
      .send(sampleReading)
      .expect(201);

    const readingId = created.body.data.reading.id;

    const response = await agentTwo.get("/api/readings").expect(200);

    expect(response.body.data.readings).toHaveLength(0);

    await agentTwo.get(`/api/readings/${readingId}`).expect(404);

    await agentTwo
      .put(`/api/readings/${readingId}`)
      .send({
        ...sampleReading,
        value: 150,
      })
      .expect(404);

    await agentTwo.delete(`/api/readings/${readingId}`).expect(404);

    // Confirm the original reading is unchanged
    const original = await agentOne
      .get(`/api/readings/${readingId}`)
      .expect(200);

    expect(original.body.data.reading.value).toBe(95);
  });

  test("should support pagination", async () => {
    for (const slot of TIME_SLOTS) {
      await agentOne
        .post("/api/readings")
        .send({
          ...sampleReading,
          slot,
        })
        .expect(201);
    }

    const response = await agentOne
      .get("/api/readings?page=1&limit=2")
      .expect(200);

    expect(response.body.data.readings).toHaveLength(2);

    expect(response.body.data.pagination.total).toBe(4);

    expect(response.body.data.pagination.totalPages).toBe(2);
  });

  test("should filter readings by date", async () => {
    await agentOne.post("/api/readings").send(sampleReading).expect(201);

    await agentOne
      .post("/api/readings")
      .send({
        ...sampleReading,
        date: "2025-01-16",
      })
      .expect(201);

    const response = await agentOne
      .get("/api/readings?date=2025-01-15")
      .expect(200);

    expect(response.body.data.readings).toHaveLength(1);

    expect(response.body.data.readings[0].date).toBe("2025-01-15");
  });
});
