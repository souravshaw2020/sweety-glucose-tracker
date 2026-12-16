import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(255, "Email is too long.")
  .email("Please enter a valid email address.")
  .toLowerCase();

const passwordSchema = z
  .string()
  .min(1, "Password is required.")
  .min(8, "Password must contain at least 8 characters.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, {
    message: "Password must not exceed 72 bytes.",
  });

// Login validation
export const loginSchema = z.object({
  email: emailSchema,

  password: passwordSchema,
});

// Registration validation
export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Full name is required.")
      .min(2, "Name must contain at least 2 characters.")
      .max(100, "Name must not exceed 100 characters."),

    email: emailSchema,

    password: passwordSchema,

    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
