import { describe, test, expect } from "vitest";

import {
  prepareDailyChartData,
  prepareMonthlyChartData,
} from "../../utils/chartUtils";

describe("Chart Utilities", () => {
  test("should generate four daily time slots", () => {
    const result = prepareDailyChartData([]);

    expect(result).toHaveLength(4);
  });

  test("should map readings to correct slot", () => {
    const readings = [
      {
        slot: "MORNING_FASTING",
        value: 95,
      },
      {
        slot: "AFTER_LUNCH",
        value: 140,
      },
    ];

    const result = prepareDailyChartData(readings);

    expect(result[0].value).toBe(95);

    expect(result[1].value).toBeNull();

    expect(result[2].value).toBe(140);

    expect(result[3].value).toBeNull();
  });

  test("should generate monthly date range", () => {
    const result = prepareMonthlyChartData([], "2025-10-01", "2025-10-15");

    expect(result).toHaveLength(15);
  });

  test("should preserve missing reading gaps", () => {
    const trend = [
      {
        date: "2025-10-01",
        highest: 140,
        lowest: 95,
        average: 117.5,
        count: 2,
      },
    ];

    const result = prepareMonthlyChartData(trend, "2025-10-01", "2025-10-03");

    expect(result[0].average).toBe(117.5);

    expect(result[1].average).toBeNull();

    expect(result[1].count).toBe(0);

    expect(result[2].average).toBeNull();
  });

  test("should support leap year February", () => {
    const result = prepareMonthlyChartData([], "2024-02-01", "2024-02-29");

    expect(result).toHaveLength(29);
  });

  test("should return empty array for missing dates", () => {
    const result = prepareMonthlyChartData([], null, null);

    expect(result).toEqual([]);
  });
});
