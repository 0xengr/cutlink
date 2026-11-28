import { describe, expect, test } from "bun:test";
import { encodeBase62, SHORT_CODE_PATTERN } from "./base62";

describe("base-62 encoding", () => {
  test("encodes the first ID as a single character", () => {
    expect(encodeBase62(1)).toBe("1");
  });

  test("encodes the last single-character value", () => {
    expect(encodeBase62(61)).toBe("Z");
  });

  test("rolls over to two characters at 62", () => {
    expect(encodeBase62(62)).toBe("10");
  });

  test("encodes a mixed value using the agreed alphabet", () => {
    expect(encodeBase62(123)).toBe("1Z");
  });

  test("stays within seven characters for the largest supported ID", () => {
    const code = encodeBase62(62 ** 7 - 1);
    expect(code).toHaveLength(7);
    expect(code).toMatch(SHORT_CODE_PATTERN);
  });

  test("refuses an ID that would need more than seven characters", () => {
    expect(() => encodeBase62(62 ** 7)).toThrow(RangeError);
  });
});
