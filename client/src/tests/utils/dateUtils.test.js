import { describe, test, expect, vi, afterEach } from "vitest";

import {
  getTodayDate,
  isValidDate,
  formatDisplayDate,
  formatFullDate,
} from "../../utils/dateUtils";

afterEach(() => {
  vi.useRealTimers();
});

describe("Date Utilities", () => {
  test("should accept valid calendar date", () => {
    expect(isValidDate("2025-10-15")).toBe(true);
  });

  test("should reject invalid calendar date", () => {
    expect(isValidDate("2025-02-30")).toBe(false);
  });

  test("should accept leap year date", () => {
    expect(isValidDate("2024-02-29")).toBe(true);
  });

  test("should reject invalid leap year date", () => {
    expect(isValidDate("2025-02-29")).toBe(false);
  });

  test("should reject incorrect date format", () => {
    expect(isValidDate("15-10-2025")).toBe(false);
  });

  test("should reject empty date", () => {
    expect(isValidDate("")).toBe(false);
  });

  test("should return correct Indian calendar date", () => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date("2025-10-15T20:00:00Z"));

    expect(getTodayDate()).toBe("2025-10-16");
  });

  test("should format display date", () => {
    const result = formatDisplayDate("2025-10-15");

    expect(result).toContain("15");

    expect(result).toContain("2025");
  });

  test("should format full date", () => {
    const result = formatFullDate("2025-10-15");

    expect(result).toContain("October");

    expect(result).toContain("2025");
  });
});
