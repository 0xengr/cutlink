import { z } from "zod";

export type ExpiryValidationResult =
  | { ok: true; expiresAt: Date | null }
  | { ok: false; error: string };

const bodySchema = z.object({
  expiresAt: z.iso.datetime({ offset: true }).optional().nullable(),
});

/** Parse the optional expiry, accepting only a future ISO date-time with an offset. */
export function validateExpiresAt(
  body: unknown,
  now: Date = new Date(),
): ExpiryValidationResult {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      error: "expiresAt must be an ISO date-time with a timezone",
    };
  }

  const value = parsed.data.expiresAt;
  if (!value) return { ok: true, expiresAt: null };

  const expiresAt = new Date(value);
  if (expiresAt.getTime() <= now.getTime()) {
    return { ok: false, error: "Expiry must be in the future" };
  }
  return { ok: true, expiresAt };
}
