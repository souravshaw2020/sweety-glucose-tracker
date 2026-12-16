import { describe, test, expect, beforeAll, afterAll } from "@jest/globals";

import request from "supertest";

import { randomUUID } from "node:crypto";

import app from "../src/app.js";

import prisma from "../src/config/database.js";

import { toDatabaseDate } from "../src/utils/date.js";

// Protect development database
const databaseName = new URL(process.env.DATABASE_URL).pathname;

if (process.env.NODE_ENV !== "test" || databaseName !== "/sweety_test_db") {
  throw new Error("Report tests require sweety_test_db.");
}

const agentOne = request.agent(app);

const agentTwo = request.agent(app);

const userOne = {
  name: "Report Patient One",
  email: `report-one-${randomUUID()}@example.com`,
  password: "Test@12345",
};

const userTwo = {
  name: "Report Patient Two",
  email: `report-two-${randomUUID()}@example.com`,
  password: "Test@12345",
};

const selectedDate = "2025-10-15";

let userOneId;

const sampleReadings = [
  // Previous month
  {
    date: "2025-09-01",
    slot: "MORNING_FASTING",
    value: 90,
  },
  {
    date: "2025-09-20",
    slot: "AFTER_LUNCH",
    value: 150,
  },
  {
    date: "2025-09-30",
    slot: "AFTER_DINNER",
    value: 120,
  },

  // Current month
  {
    date: "2025-10-01",
    slot: "MORNING_FASTING",
    value: 100,
  },
  {
    date: "2025-10-10",
    slot: "AFTER_BREAKFAST",
    value: 130,
  },

  // Selected date
  {
    date: "2025-10-15",
    slot: "MORNING_FASTING",
    value: 95,
  },
  {
    date: "2025-10-15",
    slot: "AFTER_BREAKFAST",
    value: 125,
  },
  {
    date: "2025-10-15",
    slot: "AFTER_LUNCH",
    value: 140,
  },
  {
    date: "2025-10-15",
    slot: "AFTER_DINNER",
    value: 130,
  },

  // Must be excluded from MTD
  {
    date: "2025-10-20",
    slot: "MORNING_FASTING",
    value: 180,
  },
];

beforeAll(async () => {
  await prisma.$connect();

  const response = await agentOne
    .post("/api/auth/register")
    .send(userOne)
    .expect(201);

  userOneId = response.body.data.user.id;

  await agentTwo.post("/api/auth/register").send(userTwo).expect(201);

  await prisma.reading.createMany({
    data: sampleReadings.map((reading) => ({
      userId: userOneId,

      date: toDatabaseDate(reading.date),

      slot: reading.slot,

      value: reading.value,
    })),
  });
});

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

describe("Reports API", () => {
  test("should return correct daily statistics", async () => {
    const response = await agentOne
      .get(`/api/reports/daily?date=${selectedDate}`)
      .expect(200);

    const report = response.body.data;

    expect(report.highest).toBe(140);

    expect(report.lowest).toBe(95);

    expect(report.average).toBe(122.5);

    expect(report.count).toBe(4);

    expect(report.hasReadings).toBe(true);
  });

  test("should return daily readings in slot order", async () => {
    const response = await agentOne
      .get(`/api/reports/daily?date=${selectedDate}`)
      .expect(200);

    const readings = response.body.data.readings;

    expect(readings).toHaveLength(4);

    expect(readings.map((reading) => reading.slot)).toEqual([
      "MORNING_FASTING",
      "AFTER_BREAKFAST",
      "AFTER_LUNCH",
      "AFTER_DINNER",
    ]);
  });

  test("should return correct MTD statistics", async () => {
    const response = await agentOne
      .get(`/api/reports/mtd?date=${selectedDate}`)
      .expect(200);

    const report = response.body.data;

    expect(report.startDate).toBe("2025-10-01");

    expect(report.endDate).toBe("2025-10-15");

    expect(report.highest).toBe(140);

    expect(report.lowest).toBe(95);

    expect(report.average).toBe(120);

    expect(report.count).toBe(6);
  });

  test("should return previous month statistics", async () => {
    const response = await agentOne
      .get(`/api/reports/monthly?date=${selectedDate}`)
      .expect(200);

    const report = response.body.data;

    expect(report.startDate).toBe("2025-09-01");

    expect(report.endDate).toBe("2025-09-30");

    expect(report.highest).toBe(150);

    expect(report.lowest).toBe(90);

    expect(report.average).toBe(120);

    expect(report.count).toBe(3);
  });

  test("should exclude readings after selected date", async () => {
    const response = await agentOne
      .get(`/api/reports/mtd?date=${selectedDate}`)
      .expect(200);

    expect(response.body.data.highest).not.toBe(180);
  });

  test("should return empty daily report", async () => {
    const response = await agentOne
      .get("/api/reports/daily?date=2024-01-01")
      .expect(200);

    const report = response.body.data;

    expect(report.count).toBe(0);

    expect(report.highest).toBeNull();

    expect(report.lowest).toBeNull();

    expect(report.average).toBeNull();

    expect(report.hasReadings).toBe(false);

    expect(report.readings).toEqual([]);
  });

  test("should return empty monthly report", async () => {
    const response = await agentOne
      .get("/api/reports/monthly?date=2024-01-01")
      .expect(200);

    const report = response.body.data;

    expect(report.count).toBe(0);

    expect(report.average).toBeNull();

    expect(report.highest).toBeNull();

    expect(report.lowest).toBeNull();
  });

  test("should reject future dates", async () => {
    const response = await agentOne
      .get("/api/reports/daily?date=2099-01-01")
      .expect(400);

    expect(response.body.message).toBe("Date cannot be in the future.");
  });

  test("should reject invalid calendar dates", async () => {
    await agentOne.get("/api/reports/daily?date=2025-02-30").expect(400);
  });

  test("should reject unauthenticated users", async () => {
    await request(app).get("/api/reports/daily").expect(401);
  });

  test("should isolate reports between patients", async () => {
    const response = await agentTwo
      .get(`/api/reports/summary?date=${selectedDate}`)
      .expect(200);

    const report = response.body.data;

    expect(report.daily.count).toBe(0);

    expect(report.monthToDate.count).toBe(0);

    expect(report.monthly.count).toBe(0);
  });

  test("should return combined dashboard reports", async () => {
    const response = await agentOne
      .get(`/api/reports/summary?date=${selectedDate}`)
      .expect(200);

    const report = response.body.data;

    expect(report.daily.count).toBe(4);

    expect(report.monthToDate.count).toBe(6);

    expect(report.monthly.count).toBe(3);
  });

  test("should round average to one decimal", async () => {
    const date = "2024-05-10";

    await prisma.reading.createMany({
      data: [
        {
          userId: userOneId,
          date: toDatabaseDate(date),
          slot: "MORNING_FASTING",
          value: 95,
        },
        {
          userId: userOneId,
          date: toDatabaseDate(date),
          slot: "AFTER_BREAKFAST",
          value: 110,
        },
        {
          userId: userOneId,
          date: toDatabaseDate(date),
          slot: "AFTER_LUNCH",
          value: 130,
        },
      ],
    });

    const response = await agentOne
      .get(`/api/reports/daily?date=${date}`)
      .expect(200);

    expect(response.body.data.average).toBe(111.7);
  });

  test("should reflect edits and deletions in reports", async () => {
    const date = "2024-06-10";

    const created = await agentOne
      .post("/api/readings")
      .send({
        date,
        slot: "MORNING_FASTING",
        value: 95,
      })
      .expect(201);

    const readingId = created.body.data.reading.id;

    await agentOne
      .put(`/api/readings/${readingId}`)
      .send({
        date,
        slot: "MORNING_FASTING",
        value: 115,
      })
      .expect(200);

    const updatedReport = await agentOne
      .get(`/api/reports/daily?date=${date}`)
      .expect(200);

    expect(updatedReport.body.data.average).toBe(115);

    await agentOne.delete(`/api/readings/${readingId}`).expect(200);

    const deletedReport = await agentOne
      .get(`/api/reports/daily?date=${date}`)
      .expect(200);

    expect(deletedReport.body.data.count).toBe(0);
  });

  test("should return month-to-date glucose trend", async () => {
    const response = await agentOne
      .get(`/api/reports/trend?date=${selectedDate}&period=mtd`)
      .expect(200);

    const report = response.body.data;

    expect(report.period).toBe("mtd");

    expect(report.startDate).toBe("2025-10-01");

    expect(report.endDate).toBe("2025-10-15");

    expect(report.trend).toHaveLength(3);

    expect(report.trend[0].date).toBe("2025-10-01");

    expect(report.trend[2].average).toBe(122.5);
  });

  test("should return previous month glucose trend", async () => {
    const response = await agentOne
      .get(`/api/reports/trend?date=${selectedDate}&period=monthly`)
      .expect(200);

    const report = response.body.data;

    expect(report.startDate).toBe("2025-09-01");

    expect(report.endDate).toBe("2025-09-30");

    expect(report.trend).toHaveLength(3);
  });

  test("should calculate daily trend statistics", async () => {
    const response = await agentOne
      .get(`/api/reports/trend?date=${selectedDate}&period=mtd`)
      .expect(200);

    const selectedDay = response.body.data.trend.find(
      (item) => item.date === selectedDate,
    );

    expect(selectedDay.highest).toBe(140);

    expect(selectedDay.lowest).toBe(95);

    expect(selectedDay.average).toBe(122.5);

    expect(selectedDay.count).toBe(4);
  });

  test("should reject invalid trend periods", async () => {
    await agentOne
      .get(`/api/reports/trend?date=${selectedDate}&period=invalid`)
      .expect(400);
  });

  test("should isolate glucose trends between users", async () => {
    const response = await agentTwo
      .get(`/api/reports/trend?date=${selectedDate}&period=mtd`)
      .expect(200);

    expect(response.body.data.trend).toEqual([]);

    expect(response.body.data.hasReadings).toBe(false);
  });

  test("should reject unauthenticated trend requests", async () => {
    await request(app).get("/api/reports/trend").expect(401);
  });

  test("should exclude dates after selected date", async () => {
    const response = await agentOne
      .get(`/api/reports/trend?date=${selectedDate}&period=mtd`)
      .expect(200);

    const futureReading = response.body.data.trend.find(
      (item) => item.date === "2025-10-20",
    );

    expect(futureReading).toBeUndefined();
  });
});
