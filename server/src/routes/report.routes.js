import express from "express";

import {
  fetchDailyReport,
  fetchMonthToDateReport,
  fetchMonthlyReport,
  fetchSummaryReport,
  fetchGlucoseTrend,
} from "../controllers/report.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.middleware.js";

import {
  reportQuerySchema,
  trendQuerySchema,
} from "../validators/report.validator.js";

const router = express.Router();

// Protect all report endpoints
router.use(protect);

// Daily report
router.get("/daily", validate(reportQuerySchema, "query"), fetchDailyReport);

// Month-to-date report
router.get(
  "/mtd",
  validate(reportQuerySchema, "query"),
  fetchMonthToDateReport,
);

// Previous month report
router.get(
  "/monthly",
  validate(reportQuerySchema, "query"),
  fetchMonthlyReport,
);

// Combined report
router.get(
  "/summary",
  validate(reportQuerySchema, "query"),
  fetchSummaryReport,
);

// Glucose chart data
router.get("/trend", validate(trendQuerySchema, "query"), fetchGlucoseTrend);

export default router;
