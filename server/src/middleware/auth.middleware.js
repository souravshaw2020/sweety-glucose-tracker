import { verifyToken } from "../utils/jwt.js";

import { getUserProfile } from "../services/auth.service.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.sweety_token;

  if (!token) {
    throw new ApiError(401, "Please log in to access this resource.");
  }

  let decoded;

  try {
    decoded = verifyToken(token);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Your session has expired. Please log in again.");
    }

    throw new ApiError(401, "Invalid authentication token.");
  }

  if (typeof decoded !== "object" || typeof decoded.userId !== "string") {
    throw new ApiError(401, "Invalid authentication token.");
  }

  const user = await getUserProfile(decoded.userId);

  req.user = user;

  next();
});
