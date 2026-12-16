import { TIME_SLOTS } from "./constants";

const shortSlotLabels = {
  MORNING_FASTING: "Fasting",
  AFTER_BREAKFAST: "Breakfast",
  AFTER_LUNCH: "Lunch",
  AFTER_DINNER: "Dinner",
};

// Format daily readings for chart
export const prepareDailyChartData = (readings = []) => {
  return TIME_SLOTS.map((slot) => {
    const reading = readings.find((item) => item.slot === slot.value);

    return {
      label: shortSlotLabels[slot.value],

      fullLabel: slot.label,

      value: reading?.value ?? null,
    };
  });
};

// Format monthly readings for chart
export const prepareMonthlyChartData = (trend = [], startDate, endDate) => {
  if (!startDate || !endDate) {
    return [];
  }

  const trendMap = new Map(trend.map((item) => [item.date, item]));

  const chartData = [];

  const currentDate = new Date(`${startDate}T00:00:00Z`);

  const lastDate = new Date(`${endDate}T00:00:00Z`);

  while (currentDate <= lastDate) {
    const dateString = currentDate.toISOString().slice(0, 10);

    const reading = trendMap.get(dateString);

    chartData.push({
      date: dateString,

      label: currentDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),

      average: reading?.average ?? null,

      highest: reading?.highest ?? null,

      lowest: reading?.lowest ?? null,

      count: reading?.count ?? 0,
    });

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return chartData;
};
