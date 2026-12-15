import "dotenv/config";

const TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

// Get today's calendar date
export const getTodayDate = () => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(new Date());

  const dateParts = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
};

// Validate YYYY-MM-DD format and actual calendar date
export const isValidDate = (dateString) => {
  if (typeof dateString !== "string") {
    return false;
  }

  const datePattern = /^[1-9]\d{3}-\d{2}-\d{2}$/;

  if (!datePattern.test(dateString)) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.toISOString().slice(0, 10) === dateString;
};

// Check whether a date is in the future
export const isFutureDate = (dateString) => {
  return dateString > getTodayDate();
};

// Convert YYYY-MM-DD to a Date for Prisma
export const toDatabaseDate = (dateString) => {
  return new Date(`${dateString}T00:00:00.000Z`);
};

// Convert database date to YYYY-MM-DD
export const formatDatabaseDate = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};
