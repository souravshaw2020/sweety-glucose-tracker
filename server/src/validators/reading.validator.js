import { z } from "zod";

import { TIME_SLOTS, GLUCOSE_LIMITS, PAGINATION } from "../utils/constants.js";

import { isValidDate, isFutureDate } from "../utils/date.js";

// Date validation
export const dateSchema = z
  .string({
    error: "Please select a date.",
  })
  .min(1, "Please select a date.")
  .refine((date) => isValidDate(date), {
    message: "Please enter a valid date in YYYY-MM-DD format.",
  })
  .refine((date) => !isFutureDate(date), {
    message: "Date cannot be in the future.",
  });

// Time slot validation
const slotSchema = z.enum(TIME_SLOTS, {
  error: "Please select a valid time slot.",
});

// Glucose value validation
const valueSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    return value;
  },

  z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Please enter a glucose value."
          : "Glucose value must be a number.",
    })
    .int("Glucose value must be a whole number.")
    .min(GLUCOSE_LIMITS.MIN, "Value must be between 40 and 600 mg/dl.")
    .max(GLUCOSE_LIMITS.MAX, "Value must be between 40 and 600 mg/dl."),
);

// Create reading validation
export const createReadingSchema = z.object({
  date: dateSchema,

  slot: slotSchema,

  value: valueSchema,
});

// Update reading validation
export const updateReadingSchema = createReadingSchema;

// Reading ID validation
export const readingIdSchema = z.object({
  id: z.string().uuid("Invalid reading ID."),
});

// Query parameter validation
export const readingQuerySchema = z.object({
  page: z
    .string()
    .regex(/^[1-9]\d*$/, "Page must be a positive integer.")
    .transform(Number)
    .pipe(z.number().int().max(1000000))
    .optional()
    .default(PAGINATION.DEFAULT_PAGE),

  limit: z
    .string()
    .regex(/^[1-9]\d*$/, "Limit must be a positive integer.")
    .transform(Number)
    .pipe(
      z.number().int().max(PAGINATION.MAX_LIMIT, "Limit cannot exceed 100."),
    )
    .optional()
    .default(PAGINATION.DEFAULT_LIMIT),

  date: dateSchema.optional(),
});
