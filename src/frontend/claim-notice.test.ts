import { describe, expect, test } from "bun:test";
import {
  CLAIM_NOTICE_KEY,
  type ClaimNoticeStorage,
  clearClaimNotice,
  readClaimNotice,
  setClaimNotice,
} from "./claim-notice";

function memoryStorage(
  initial: Record<string, string> = {},
): ClaimNoticeStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe("claim notice marker", () => {
  test("a fresh browser session has no notice to show", () => {
    expect(readClaimNotice(memoryStorage())).toBe(false);
  });

  test("setting the marker makes the notice available", () => {
    const storage = memoryStorage();
    setClaimNotice(storage);
    expect(readClaimNotice(storage)).toBe(true);
  });

  test("clearing the marker stops the notice reappearing", () => {
    const storage = memoryStorage();
    setClaimNotice(storage);
    clearClaimNotice(storage);
    expect(readClaimNotice(storage)).toBe(false);
  });

  test("an unrelated stored value is not a claim notice", () => {
    expect(readClaimNotice(memoryStorage({ [CLAIM_NOTICE_KEY]: "yes" }))).toBe(
      false,
    );
    expect(readClaimNotice(memoryStorage({ "cutlink:other": "1" }))).toBe(
      false,
    );
  });

  test("clearing leaves other stored values alone", () => {
    const storage = memoryStorage({ "cutlink:other": "keep" });
    clearClaimNotice(storage);
    clearClaimNotice(storage);
    expect(storage.getItem("cutlink:other")).toBe("keep");
  });
});
