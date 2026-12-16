import "dotenv/config";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.includes("YOUR_")) {
  throw new Error("Please configure a valid JWT_SECRET in your .env file.");
}

// Generate JWT token
export const generateToken = (userId) => {
  return jwt.sign(
    {
      userId,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      algorithm: "HS256",
    },
  );
};

// Verify JWT token
export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET, {
    algorithms: ["HS256"],
  });
};

// Cookie configuration
const cookieOptions = {
  httpOnly: true,

  secure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : process.env.NODE_ENV === "production",

  sameSite: "lax",

  path: "/",
};

// Send authentication cookie
export const sendTokenCookie = (res, userId) => {
  const token = generateToken(userId);

  const decoded = jwt.decode(token);

  res.cookie("sweety_token", token, {
    ...cookieOptions,
    expires: new Date(decoded.exp * 1000),
  });
};

// Clear authentication cookie
export const clearTokenCookie = (res) => {
  res.clearCookie("sweety_token", cookieOptions);
};
