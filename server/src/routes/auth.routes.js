import express from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import { registerSchema, loginSchema } from "../validators/auth.validator.js";

import validate from "../middleware/validate.middleware.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

// Logout also clears expired cookies
router.post("/logout", logout);

// Protected routes
router.get("/me", protect, getCurrentUser);

export default router;
