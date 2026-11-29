import type { AnalyticsView } from "@/src/domain/analytics";
import type { ApiResult } from "./api";

/** The UI default when the page address has no usable view. */
export const DEFAULT_ANALYTICS_VIEW: AnalyticsView = "7d";

/** The views the detail page offers, also used to validate the page address. */
export const ANALYTICS_VIEWS: readonly AnalyticsView[] = ["1d", "7d", "30d"];

/**
 * Read the view from a page address. Only a single supported value is used;
 * everything else falls back to 7d so the API always receives a valid view.
 */
export function resolveAnalyticsView(
  value: string | string[] | undefined | null,
): AnalyticsView {
  if (
    typeof value === "string" &&
    ANALYTICS_VIEWS.includes(value as AnalyticsView)
  ) {
    return value as AnalyticsView;
  }
  return DEFAULT_ANALYTICS_VIEW;
}

const countFormatter = new Intl.NumberFormat("en-US");
const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** Format a count the same way in the total, chart tooltip and text table. */
export function formatClickCount(count: number): string {
  return countFormatter.format(count);
}

/** Label an API UTC day without depending on the reader's timezone. */
export function formatUtcDay(date: string): string {
  return dayFormatter.format(new Date(`${date}T00:00:00Z`));
}

/** Name a referrer host, with a clear label when no host was recorded. */
export function referrerHostLabel(host: string | null): string {
  return host ?? "No referrer host";
}

export type AnalyticsFailure =
  | { kind: "forbidden"; message: string }
  | { kind: "not-found"; message: string }
  | { kind: "sign-in" }
  | { kind: "generic"; message: string };

type FailedResult = Extract<ApiResult<unknown>, { ok: false }>;

/** Turn a failed analytics read into guidance a visitor can act on. */
export function analyticsFailure({
  status,
  error,
}: FailedResult): AnalyticsFailure {
  if (status === 401) return { kind: "sign-in" };
  if (status === 403) {
    return {
      kind: "forbidden",
      message: "These analytics are private to this Link's Owner.",
    };
  }
  if (status === 404) {
    return { kind: "not-found", message: "This Link was not found." };
  }
  return {
    kind: "generic",
    message: error || "Something went wrong. Please try again.",
  };
}
