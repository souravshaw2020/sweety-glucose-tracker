import bcrypt from "bcrypt";

import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";

const SALT_ROUNDS = 12;

// Fields returned to the client
const publicUserFields = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
};

// Register a new user
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },

      select: publicUserFields,
    });

    return user;
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "An account with this email already exists.");
    }

    throw error;
  }
};

// Login existing user
export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },

    select: {
      ...publicUserFields,
      password: true,
    },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password.");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
};

// Get authenticated user profile
export const getUserProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },

    select: publicUserFields,
  });

  if (!user) {
    throw new ApiError(
      401,
      "Your account could not be found. Please log in again.",
    );
  }

  return user;
};
