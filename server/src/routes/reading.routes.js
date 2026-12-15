import express from "express";

import {
  addReading,
  fetchReadings,
  fetchReading,
  editReading,
  removeReading,
} from "../controllers/reading.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.middleware.js";

import {
  createReadingSchema,
  updateReadingSchema,
  readingIdSchema,
  readingQuerySchema,
} from "../validators/reading.validator.js";

const router = express.Router();

// Protect all reading routes
router.use(protect);

// Create reading
router.post("/", validate(createReadingSchema), addReading);

// Fetch all readings
router.get("/", validate(readingQuerySchema, "query"), fetchReadings);

// Fetch single reading
router.get("/:id", validate(readingIdSchema, "params"), fetchReading);

// Update reading
router.put(
  "/:id",
  validate(readingIdSchema, "params"),
  validate(updateReadingSchema),
  editReading,
);

// Delete reading
router.delete("/:id", validate(readingIdSchema, "params"), removeReading);

export default router;
