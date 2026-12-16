import asyncHandler from "../utils/asyncHandler.js";

import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
  getSummaryReport,
  getGlucoseTrend,
} from "../services/report.service.js";

// GET /api/reports/daily
export const fetchDailyReport = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { date } = req.validated.query;

  const report = await getDailyReport(userId, date);

  return res.status(200).json({
    success: true,

    message: report.hasReadings
      ? "Daily report fetched successfully."
      : "No readings recorded for this date.",

    data: report,
  });
});

// GET /api/reports/mtd
export const fetchMonthToDateReport = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { date } = req.validated.query;

  const report = await getMonthToDateReport(userId, date);

  return res.status(200).json({
    success: true,

    message: report.hasReadings
      ? "Month-to-date report fetched successfully."
      : "No readings recorded for this period.",

    data: report,
  });
});

// GET /api/reports/monthly
export const fetchMonthlyReport = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { date } = req.validated.query;

  const report = await getMonthlyReport(userId, date);

  return res.status(200).json({
    success: true,

    message: report.hasReadings
      ? "Previous month report fetched successfully."
      : "No readings recorded for the previous month.",

    data: report,
  });
});

// GET /api/reports/summary
export const fetchSummaryReport = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { date } = req.validated.query;

  const report = await getSummaryReport(userId, date);

  return res.status(200).json({
    success: true,

    message: "Dashboard reports fetched successfully.",

    data: report,
  });
});

// GET /api/reports/trend
export const fetchGlucoseTrend = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { date, period } = req.validated.query;

  const report = await getGlucoseTrend(userId, date, period);

  return res.status(200).json({
    success: true,

    message: report.hasReadings
      ? "Glucose trend fetched successfully."
      : "No readings found for this period.",

    data: report,
  });
});
