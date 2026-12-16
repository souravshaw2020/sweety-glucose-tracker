import api from "./axios";

// Daily report
export const getDailyReport = async (date, signal) => {
  const response = await api.get("/reports/daily", {
    params: { date },
    signal,
  });

  return response.data;
};

// Month-to-date report
export const getMonthToDateReport = async (date, signal) => {
  const response = await api.get("/reports/mtd", {
    params: { date },
    signal,
  });

  return response.data;
};

// Previous month report
export const getMonthlyReport = async (date, signal) => {
  const response = await api.get("/reports/monthly", {
    params: { date },
    signal,
  });

  return response.data;
};

// Combined dashboard report
export const getSummaryReport = async (date, signal) => {
  const response = await api.get("/reports/summary", {
    params: { date },
    signal,
  });

  return response.data;
};

// Glucose trend for charts
export const getGlucoseTrend = async (date, period, signal) => {
  const response = await api.get("/reports/trend", {
    params: {
      date,
      period,
    },

    signal,
  });

  return response.data;
};
