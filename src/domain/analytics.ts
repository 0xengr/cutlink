import { ValidationError } from "./errors";

export const DAY_MS = 86_400_000;

/** One stored record of a Click, with only its time and referrer host. */
export interface ClickEvent {
  id: number;
  linkId: number;
  occurredAt: Date;
  referrerHost: string | null;
}

export type NewClickEvent = Omit<ClickEvent, "id">;

/** The two writes a successful Click needs, kept together so they can be atomic. */
export interface ClickRecord {
  shortCode: string;
  linkId: number;
  occurredAt: Date;
  referrerHost: string | null;
}

export interface DailyClickCount {
  date: string;
  clicks: number;
}

export interface ReferrerCount {
  host: string | null;
  clicks: number;
}

/** Click Events older than this are pruned; the link's click total is kept. */
export const CLICK_EVENT_RETENTION_DAYS = 90;

export type AnalyticsView = "1d" | "7d" | "30d";

const VIEW_DAYS: Record<AnalyticsView, number> = {
  "1d": 1,
  "7d": 7,
  "30d": 30,
};

export interface Analytics {
  view: AnalyticsView;
  totalClicks: number;
  daily: DailyClickCount[];
  byReferrerHost: ReferrerCount[];
}

/** Number of UTC days in an Analytics View, including today. */
export function daysInView(view: AnalyticsView) {
  return VIEW_DAYS[view];
}

export function parseAnalyticsView(value: string | null): AnalyticsView {
  if (value && Object.hasOwn(VIEW_DAYS, value)) return value as AnalyticsView;
  throw new ValidationError("view must be 1d, 7d or 30d");
}
