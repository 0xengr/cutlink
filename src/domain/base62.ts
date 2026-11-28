const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const SHORT_CODE_PATTERN = new RegExp(`^[${ALPHABET}]{1,7}$`);

/** Encode a sequential ID as a base-62 short code. */
export function encodeBase62(id: number): string {
  if (!Number.isSafeInteger(id) || id < 0) {
    throw new RangeError("ID must be a non-negative safe integer");
  }

  if (id === 0) return "0";

  let remaining = id;
  let code = "";

  while (remaining > 0) {
    code = ALPHABET[remaining % 62] + code;
    remaining = Math.floor(remaining / 62);
  }

  if (!SHORT_CODE_PATTERN.test(code)) {
    throw new RangeError("ID is too large for a seven-character short code");
  }

  return code;
}
