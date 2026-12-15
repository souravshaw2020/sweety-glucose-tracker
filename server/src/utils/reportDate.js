import { toDatabaseDate, formatDatabaseDate } from "./date.js";

// Daily report range
export const getDailyRange = (selectedDate) => {
  const date = toDatabaseDate(selectedDate);

  return {
    startDate: date,
    endDate: date,
  };
};

// Month-to-date report range
export const getMonthToDateRange = (selectedDate) => {
  const date = toDatabaseDate(selectedDate);

  const year = date.getUTCFullYear();

  const month = date.getUTCMonth();

  const startDate = new Date(Date.UTC(year, month, 1));

  return {
    startDate,
    endDate: date,
  };
};

// Previous month report range
export const getPreviousMonthRange = (selectedDate) => {
  const date = toDatabaseDate(selectedDate);

  const year = date.getUTCFullYear();

  const month = date.getUTCMonth();

  const startDate = new Date(Date.UTC(year, month - 1, 1));

  const endDate = new Date(Date.UTC(year, month, 0));

  return {
    startDate,
    endDate,
  };
};

// Format date range for API response
export const formatReportRange = (startDate, endDate) => {
  return {
    startDate: formatDatabaseDate(startDate),
    endDate: formatDatabaseDate(endDate),
  };
};
