import { z } from "zod";

import { dateSchema } from "./reading.validator.js";

import { getTodayDate } from "../utils/date.js";

export const reportQuerySchema = z.object({
  date: dateSchema.optional().transform((date) => date ?? getTodayDate()),
});
