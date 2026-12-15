import { registerUser, loginUser } from "../services/auth.service.js";

import { sendTokenCookie, clearTokenCookie } from "../utils/jwt.js";

import asyncHandler from "../utils/asyncHandler.js";

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  sendTokenCookie(res, user.id);

  return res.status(201).json({
    success: true,
    message: "User registered successfully.",
    data: {
      user,
    },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body);

  sendTokenCookie(res, user.id);

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      user,
    },
  });
});

// POST /api/auth/logout
export const logout = (req, res) => {
  clearTokenCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// GET /api/auth/me
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User profile fetched successfully.",
    data: {
      user: req.user,
    },
  });
});
