/** The browser-session key that marks a signup whose claim should be announced. */
export const CLAIM_NOTICE_KEY = "cutlink:claim-notice";
const CLAIM_NOTICE_VALUE = "1";

/** The small slice of sessionStorage the claim notice needs. */
export type ClaimNoticeStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/** Mark this browser session as coming from a signup that claimed a Link. */
export function setClaimNotice(storage: ClaimNoticeStorage): void {
  storage.setItem(CLAIM_NOTICE_KEY, CLAIM_NOTICE_VALUE);
}

/** Consume the marker so the notice cannot be shown a second time. */
export function clearClaimNotice(storage: ClaimNoticeStorage): void {
  storage.removeItem(CLAIM_NOTICE_KEY);
}

/** Whether this browser session still owes the visitor a one-time notice. */
export function readClaimNotice(storage: ClaimNoticeStorage): boolean {
  return storage.getItem(CLAIM_NOTICE_KEY) === CLAIM_NOTICE_VALUE;
}
