import { describe, expect, it } from "vitest";
import { isHolidaySeason } from "../lib/holiday";

describe("Christmas season in local time", () => {
  it("starts on December 1", () => {
    expect(isHolidaySeason(new Date(2026, 10, 30))).toBe(false);
    expect(isHolidaySeason(new Date(2026, 11, 1))).toBe(true);
  });
  it("ends after January 6", () => {
    expect(isHolidaySeason(new Date(2027, 0, 6))).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 7))).toBe(false);
  });
  it("includes December 31 and January 1", () => {
    expect(isHolidaySeason(new Date(2026, 11, 31))).toBe(true);
    expect(isHolidaySeason(new Date(2027, 0, 1))).toBe(true);
  });
});