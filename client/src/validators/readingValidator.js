import { z } from "zod";

import { GLUCOSE_LIMITS, TIME_SLOTS } from "../utils/constants";

import { getTodayDate, isValidDate } from "../utils/dateUtils";

const validSlots = TIME_SLOTS.map((slot) => slot.value);

export const readingSchema = z.object({
  date: z
    .string()
    .min(1, "Please select a date.")
    .refine((date) => isValidDate(date), {
      message: "Please enter a valid date.",
    })
    .refine((date) => date <= getTodayDate(), {
      message: "Date cannot be in the future.",
    }),

  slot: z
    .string()
    .min(1, "Please select a time slot.")
    .refine((slot) => validSlots.includes(slot), {
      message: "Please select a valid time slot.",
    }),

  value: z
    .string()
    .trim()
    .min(1, "Please enter a glucose value.")
    .regex(/^\d+$/, "Glucose value must be a whole number.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(GLUCOSE_LIMITS.MIN, "Value must be between 40 and 600 mg/dl.")
        .max(GLUCOSE_LIMITS.MAX, "Value must be between 40 and 600 mg/dl."),
    ),
});
