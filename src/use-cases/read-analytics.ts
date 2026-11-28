import {
  type Analytics,
  CLICK_EVENT_RETENTION_DAYS,
  DAY_MS,
  daysInView,
  parseAnalyticsView,
} from "../domain/analytics";
import type { LinkStore } from "../domain/link";
import { requireOwnedLink } from "./owned-link";

export interface ReadAnalyticsDeps {
  store: LinkStore;
}

export interface ReadAnalyticsInput {
  shortCode: string;
  ownerId: string;
  view: string | null;
}

/** Read an Analytics View for one of the Owner's links. */
export async function readAnalytics(
  { shortCode, ownerId, view: requestedView }: ReadAnalyticsInput,
  deps: ReadAnalyticsDeps,
): Promise<Analytics> {
  const link = await requireOwnedLink(shortCode, ownerId, deps.store);
  const view = parseAnalyticsView(requestedView);
  const now = new Date();

  // Clicks prune on write; this also covers views whose clicks stopped long ago.
  await deps.store.deleteClickEventsBefore(
    new Date(now.getTime() - CLICK_EVENT_RETENTION_DAYS * DAY_MS),
  );

  const days = daysInView(view);
  const since = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - days + 1,
    ),
  );
  const until = new Date(since.getTime() + days * DAY_MS);
  const dailyCounts = await deps.store.readDailyClickCounts(
    link.id,
    since,
    until,
  );
  const countsByDate = new Map(
    dailyCounts.map((day) => [day.date, day.clicks]),
  );
  const daily = Array.from({ length: days }, (_, index) => {
    const date = new Date(since.getTime() + index * DAY_MS)
      .toISOString()
      .slice(0, 10);
    return { date, clicks: countsByDate.get(date) ?? 0 };
  });
  const byReferrerHost = await deps.store.readReferrerCounts(
    link.id,
    since,
    until,
  );

  return { view, totalClicks: link.clickCount, daily, byReferrerHost };
}
