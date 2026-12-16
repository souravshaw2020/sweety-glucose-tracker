import prisma from "../config/database.js";

import { SLOT_LABELS } from "../utils/constants.js";

import { formatDatabaseDate } from "../utils/date.js";

import {
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
  formatReportRange,
} from "../utils/reportDate.js";

// Calculate average rounded to one decimal
const calculateAverage = (sum, count) => {
  if (count === 0) {
    return null;
  }

  return Math.round((sum * 10) / count) / 10;
};

// Generate empty report statistics
const getEmptyStatistics = () => {
  return {
    highest: null,
    lowest: null,
    average: null,
    count: 0,
  };
};

// Calculate statistics from daily readings
const calculateDailyStatistics = (readings) => {
  if (readings.length === 0) {
    return getEmptyStatistics();
  }

  const values = readings.map((reading) => reading.value);

  const sum = values.reduce((total, value) => total + value, 0);

  return {
    highest: Math.max(...values),

    lowest: Math.min(...values),

    average: calculateAverage(sum, values.length),

    count: values.length,
  };
};

// Reusable aggregation function
const aggregateReadings = async (userId, startDate, endDate, db = prisma) => {
  const result = await db.reading.aggregate({
    where: {
      userId,

      date: {
        gte: startDate,
        lte: endDate,
      },
    },

    _max: {
      value: true,
    },

    _min: {
      value: true,
    },

    _sum: {
      value: true,
    },

    _count: {
      _all: true,
    },
  });

  const count = result._count._all;

  if (count === 0) {
    return getEmptyStatistics();
  }

  return {
    highest: result._max.value,

    lowest: result._min.value,

    average: calculateAverage(result._sum.value, count),

    count,
  };
};

// DAILY REPORT
export const getDailyReport = async (userId, selectedDate, db = prisma) => {
  const { startDate, endDate } = getDailyRange(selectedDate);

  const readings = await db.reading.findMany({
    where: {
      userId,
      date: startDate,
    },

    select: {
      id: true,
      date: true,
      slot: true,
      value: true,
    },

    orderBy: {
      slot: "asc",
    },
  });

  const statistics = calculateDailyStatistics(readings);

  const formattedReadings = readings.map((reading) => ({
    id: reading.id,

    date: formatDatabaseDate(reading.date),

    slot: reading.slot,

    slotLabel: SLOT_LABELS[reading.slot],

    value: reading.value,
  }));

  return {
    type: "DAILY",

    selectedDate,

    ...formatReportRange(startDate, endDate),

    unit: "mg/dl",

    ...statistics,

    hasReadings: statistics.count > 0,

    readings: formattedReadings,
  };
};

// MONTH-TO-DATE REPORT
export const getMonthToDateReport = async (
  userId,
  selectedDate,
  db = prisma,
) => {
  const { startDate, endDate } = getMonthToDateRange(selectedDate);

  const statistics = await aggregateReadings(userId, startDate, endDate, db);

  return {
    type: "MONTH_TO_DATE",

    selectedDate,

    ...formatReportRange(startDate, endDate),

    unit: "mg/dl",

    ...statistics,

    hasReadings: statistics.count > 0,
  };
};

// PREVIOUS MONTH REPORT
export const getMonthlyReport = async (userId, selectedDate, db = prisma) => {
  const { startDate, endDate } = getPreviousMonthRange(selectedDate);

  const statistics = await aggregateReadings(userId, startDate, endDate, db);

  return {
    type: "MONTHLY",

    selectedDate,

    ...formatReportRange(startDate, endDate),

    unit: "mg/dl",

    ...statistics,

    hasReadings: statistics.count > 0,
  };
};

// COMBINED DASHBOARD REPORT
export const getSummaryReport = async (userId, selectedDate) => {
  return prisma.$transaction(
    async (tx) => {
      const daily = await getDailyReport(userId, selectedDate, tx);

      const monthToDate = await getMonthToDateReport(userId, selectedDate, tx);

      const monthly = await getMonthlyReport(userId, selectedDate, tx);

      return {
        selectedDate,

        daily,

        monthToDate,

        monthly,
      };
    },
    {
      isolationLevel: "RepeatableRead",
    },
  );
};

// GLUCOSE TREND REPORT
export const getGlucoseTrend = async (userId, selectedDate, period) => {
  const { startDate, endDate } =
    period === "monthly"
      ? getPreviousMonthRange(selectedDate)
      : getMonthToDateRange(selectedDate);

  const readings = await prisma.reading.groupBy({
    by: ["date"],

    where: {
      userId,

      date: {
        gte: startDate,
        lte: endDate,
      },
    },

    _max: {
      value: true,
    },

    _min: {
      value: true,
    },

    _sum: {
      value: true,
    },

    _count: {
      _all: true,
    },

    orderBy: {
      date: "asc",
    },
  });

  const trend = readings.map((reading) => ({
    date: formatDatabaseDate(reading.date),

    highest: reading._max.value,

    lowest: reading._min.value,

    average: calculateAverage(reading._sum.value, reading._count._all),

    count: reading._count._all,
  }));

  return {
    period,

    selectedDate,

    ...formatReportRange(startDate, endDate),

    unit: "mg/dl",

    hasReadings: trend.length > 0,

    trend,
  };
};
