import "dotenv/config";

import bcrypt from "bcrypt";

import prisma from "../src/config/database.js";

import {
  getTodayDate,
  toDatabaseDate,
  formatDatabaseDate,
} from "../src/utils/date.js";

import { getPreviousMonthRange } from "../src/utils/reportDate.js";

import { TIME_SLOTS } from "../src/utils/constants.js";

const DEMO_NAME = process.env.DEMO_NAME || "Demo Patient";

const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@sweety.example")
  .trim()
  .toLowerCase();

const DEMO_PASSWORD = process.env.DEMO_PASSWORD;

// Generate consistent synthetic glucose values
const generateGlucoseValue = (date, slotIndex) => {
  const baseValues = [95, 125, 140, 120];

  const day = date.getUTCDate();

  const month = date.getUTCMonth() + 1;

  const variation = ((day * 7 + month * 3 + slotIndex * 5) % 25) - 12;

  return baseValues[slotIndex] + variation;
};

// Create demo user safely
const createDemoUser = async () => {
  if (
    !DEMO_PASSWORD ||
    DEMO_PASSWORD.length < 8 ||
    Buffer.byteLength(DEMO_PASSWORD, "utf8") > 72 ||
    DEMO_PASSWORD.includes("REPLACE_WITH")
  ) {
    throw new Error("Set a valid DEMO_PASSWORD in your environment.");
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      email: DEMO_EMAIL,
    },
  });

  if (existingUser) {
    const matches = await bcrypt.compare(DEMO_PASSWORD, existingUser.password);

    if (!matches) {
      throw new Error(
        "The demo email already exists with a different password.",
      );
    }

    console.log("Demo user already exists.");

    return existingUser;
  }

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);

  const user = await prisma.user.create({
    data: {
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: hashedPassword,
    },
  });

  console.log("Demo user created successfully.");

  return user;
};

// Generate sample readings
const generateSampleReadings = (userId) => {
  const todayString = getTodayDate();

  const today = toDatabaseDate(todayString);

  const previousMonth = getPreviousMonthRange(todayString);

  const startDate = new Date(previousMonth.startDate);

  const readings = [];

  const currentDate = new Date(startDate);

  while (currentDate <= today) {
    const dateString = formatDatabaseDate(currentDate);

    const isToday = dateString === todayString;

    // Leave the last slot available today
    const slots = isToday ? TIME_SLOTS.slice(0, 3) : TIME_SLOTS;

    slots.forEach((slot, index) => {
      readings.push({
        userId,

        date: new Date(currentDate),

        slot,

        value: generateGlucoseValue(currentDate, index),
      });
    });

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return readings;
};

// Main seed function
const main = async () => {
  console.log("-----------------------------------");
  console.log("Starting Sweety database seed...");
  console.log("-----------------------------------");

  const user = await createDemoUser();

  const readings = generateSampleReadings(user.id);

  const result = await prisma.reading.createMany({
    data: readings,

    skipDuplicates: true,
  });

  const totalReadings = await prisma.reading.count({
    where: {
      userId: user.id,
    },
  });

  console.log("-----------------------------------");

  console.log("Database seeding completed.");

  console.log(`Demo email: ${user.email}`);

  console.log(`New readings inserted: ${result.count}`);

  console.log(`Total demo readings: ${totalReadings}`);

  console.log("-----------------------------------");
};

// Execute seed
main()
  .catch((error) => {
    console.error("Database seeding failed:", error.message);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
