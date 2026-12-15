import prisma from "../config/database.js";

import ApiError from "../utils/ApiError.js";

import {
  SLOT_LABELS,
  MAX_READINGS_PER_DAY,
  PAGINATION,
} from "../utils/constants.js";

import { toDatabaseDate, formatDatabaseDate } from "../utils/date.js";

// Format reading before returning it to the client
const formatReading = (reading) => {
  return {
    id: reading.id,
    date: formatDatabaseDate(reading.date),
    slot: reading.slot,
    slotLabel: SLOT_LABELS[reading.slot],
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
};

// Create a duplicate slot error
const duplicateSlotError = (slot) => {
  const slotLabel = SLOT_LABELS[slot];

  return new ApiError(
    409,
    `You already have a reading for ${slotLabel} on this date.`,
  );
};

// Check duplicate slot and daily limit
const validateReadingAvailability = async ({
  userId,
  date,
  slot,
  excludeReadingId,
}) => {
  const existingReadings = await prisma.reading.findMany({
    where: {
      userId,
      date,

      ...(excludeReadingId && {
        id: {
          not: excludeReadingId,
        },
      }),
    },

    select: {
      id: true,
      slot: true,
    },
  });

  // Check maximum readings
  if (existingReadings.length >= MAX_READINGS_PER_DAY) {
    throw new ApiError(409, "You can add only 4 readings per day.");
  }

  // Check duplicate slot
  const duplicateReading = existingReadings.find(
    (reading) => reading.slot === slot,
  );

  if (duplicateReading) {
    throw duplicateSlotError(slot);
  }
};

// CREATE READING
export const createReading = async (userId, readingData) => {
  const { date, slot, value } = readingData;

  const readingDate = toDatabaseDate(date);

  await validateReadingAvailability({
    userId,
    date: readingDate,
    slot,
  });

  try {
    const reading = await prisma.reading.create({
      data: {
        userId,
        date: readingDate,
        slot,
        value,
      },
    });

    return formatReading(reading);
  } catch (error) {
    // Database-level duplicate protection
    if (error.code === "P2002") {
      throw duplicateSlotError(slot);
    }

    throw error;
  }
};

// GET ALL READINGS
export const getAllReadings = async (userId, filters = {}) => {
  const {
    page = PAGINATION.DEFAULT_PAGE,
    limit = PAGINATION.DEFAULT_LIMIT,
    date,
  } = filters;

  const skip = (page - 1) * limit;

  const where = {
    userId,
  };

  if (date) {
    where.date = toDatabaseDate(date);
  }

  const [readings, total] = await prisma.$transaction([
    prisma.reading.findMany({
      where,

      orderBy: [
        {
          date: "desc",
        },
        {
          slot: "asc",
        },
      ],

      skip,

      take: limit,
    }),

    prisma.reading.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    readings: readings.map(formatReading),

    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  };
};

// GET SINGLE READING
export const getReadingById = async (userId, readingId) => {
  const reading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!reading) {
    throw new ApiError(404, "Reading not found.");
  }

  return formatReading(reading);
};

// UPDATE READING
export const updateReading = async (userId, readingId, readingData) => {
  const { date, slot, value } = readingData;

  const existingReading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!existingReading) {
    throw new ApiError(404, "Reading not found.");
  }

  const readingDate = toDatabaseDate(date);

  await validateReadingAvailability({
    userId,
    date: readingDate,
    slot,
    excludeReadingId: readingId,
  });

  try {
    const updatedReading = await prisma.reading.update({
      where: {
        id: readingId,
        userId,
      },

      data: {
        date: readingDate,
        slot,
        value,
      },
    });

    return formatReading(updatedReading);
  } catch (error) {
    if (error.code === "P2002") {
      throw duplicateSlotError(slot);
    }

    if (error.code === "P2025") {
      throw new ApiError(404, "Reading not found.");
    }

    throw error;
  }
};

// DELETE READING
export const deleteReading = async (userId, readingId) => {
  const result = await prisma.reading.deleteMany({
    where: {
      id: readingId,
      userId,
    },
  });

  if (result.count === 0) {
    throw new ApiError(404, "Reading not found.");
  }

  return {
    id: readingId,
  };
};
