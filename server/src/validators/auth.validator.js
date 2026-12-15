import { z } from "zod";

const emailSchema = z
  .string({
    error: "Email is required.",
  })
  .trim()
  .min(1, "Email is required.")
  .max(255, "Email is too long.")
  .email("Please enter a valid email address.")
  .toLowerCase();

const passwordSchema = z
  .string({
    error: "Password is required.",
  })
  .min(8, "Password must be at least 8 characters long.")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must not exceed 72 bytes.",
  });

// Register validation
export const registerSchema = z.object({
  name: z
    .string({
      error: "Name is required.",
    })
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name must not exceed 100 characters."),

  email: emailSchema,

  password: passwordSchema,
});

// Login validation
export const loginSchema = z.object({
  email: emailSchema,

  password: passwordSchema,
});
