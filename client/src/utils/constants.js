export const TIME_SLOTS = [
  {
    value: "MORNING_FASTING",
    label: "Morning (fasting)",
  },
  {
    value: "AFTER_BREAKFAST",
    label: "After breakfast",
  },
  {
    value: "AFTER_LUNCH",
    label: "After lunch",
  },
  {
    value: "AFTER_DINNER",
    label: "After dinner",
  },
];

export const GLUCOSE_LIMITS = {
  MIN: 40,
  MAX: 600,
};

export const MAX_READINGS_PER_DAY = 4;

export const DEFAULT_PAGE_SIZE = 10;

export const APP_TIMEZONE = "Asia/Kolkata";

export const GLUCOSE_UNIT = "mg/dl";

export const REPORT_TABS = [
  {
    id: "daily",
    label: "Daily",
    description: "Selected date",
  },
  {
    id: "mtd",
    label: "Month-to-date",
    description: "Current month progress",
  },
  {
    id: "monthly",
    label: "Previous month",
    description: "Previous calendar month",
  },
];

export const CHART_COLORS = {
  average: "#0f766e",
  highest: "#7c3aed",
  lowest: "#2563eb",
  reading: "#0d9488",
};
