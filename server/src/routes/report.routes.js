import express from "express";

import {
  fetchDailyReport,
  fetchMonthToDateReport,
  fetchMonthlyReport,
  fetchSummaryReport,
} from "../controllers/report.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.middleware.js";

import { reportQuerySchema } from "../validators/report.validator.js";

const router = express.Router();

// Protect all report endpoints
router.use(protect);

// Validate report query parameters
router.use(validate(reportQuerySchema, "query"));

// Daily report
router.get("/daily", fetchDailyReport);

// Month-to-date report
router.get("/mtd", fetchMonthToDateReport);

// Previous month report
router.get("/monthly", fetchMonthlyReport);

// Combined dashboard report
router.get("/summary", fetchSummaryReport);

export default router;
