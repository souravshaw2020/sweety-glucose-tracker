import { describe, test, expect } from "vitest";

import { readingSchema } from "../../validators/readingValidator";

const validReading = {
  date: "2025-01-15",
  slot: "MORNING_FASTING",
  value: "95",
};

describe("Reading validation", () => {
  test("should accept valid reading", () => {
    const result = readingSchema.safeParse(validReading);

    expect(result.success).toBe(true);
  });

  test("should convert string value into number", () => {
    const result = readingSchema.safeParse(validReading);

    expect(result.success).toBe(true);

    expect(result.data.value).toBe(95);

    expect(typeof result.data.value).toBe("number");
  });

  test("should reject empty glucose value", () => {
    const result = readingSchema.safeParse({
      ...validReading,
      value: "",
    });

    expect(result.success).toBe(false);
  });

  test.each(["39", "601", "-1", "0", "95.5", "hello", "12abc", " "])(
    "should reject invalid glucose value %s",
    (value) => {
      const result = readingSchema.safeParse({
        ...validReading,
        value,
      });

      expect(result.success).toBe(false);
    },
  );

  test.each(["40", "600"])("should accept boundary value %s", (value) => {
    const result = readingSchema.safeParse({
      ...validReading,
      value,
    });

    expect(result.success).toBe(true);
  });

  test("should reject future dates", () => {
    const result = readingSchema.safeParse({
      ...validReading,
      date: "2099-01-01",
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid calendar dates", () => {
    const result = readingSchema.safeParse({
      ...validReading,
      date: "2025-02-30",
    });

    expect(result.success).toBe(false);
  });

  test("should reject invalid slot", () => {
    const result = readingSchema.safeParse({
      ...validReading,
      slot: "EVENING",
    });

    expect(result.success).toBe(false);
  });

  test("should reject missing slot", () => {
    const result = readingSchema.safeParse({
      ...validReading,
      slot: "",
    });

    expect(result.success).toBe(false);
  });
});
