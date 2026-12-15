import { describe, test, expect } from "@jest/globals";

import {
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
  formatReportRange,
} from "../src/utils/reportDate.js";

describe("Report Date Utilities", () => {
  test("should calculate daily range", () => {
    const range = getDailyRange("2026-10-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2026-10-15",
      endDate: "2026-10-15",
    });
  });

  test("should calculate month-to-date range", () => {
    const range = getMonthToDateRange("2026-10-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2026-10-01",
      endDate: "2026-10-15",
    });
  });

  test("should calculate previous month range", () => {
    const range = getPreviousMonthRange("2026-10-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2026-09-01",
      endDate: "2026-09-30",
    });
  });

  test("should handle January year transition", () => {
    const range = getPreviousMonthRange("2026-01-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2025-12-01",
      endDate: "2025-12-31",
    });
  });

  test("should handle February in leap year", () => {
    const range = getPreviousMonthRange("2024-03-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2024-02-01",
      endDate: "2024-02-29",
    });
  });

  test("should handle February in non-leap year", () => {
    const range = getPreviousMonthRange("2025-03-15");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2025-02-01",
      endDate: "2025-02-28",
    });
  });

  test("should handle first day of month", () => {
    const range = getMonthToDateRange("2026-10-01");

    const result = formatReportRange(range.startDate, range.endDate);

    expect(result).toEqual({
      startDate: "2026-10-01",
      endDate: "2026-10-01",
    });
  });
});
