"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Analytics, AnalyticsView } from "@/src/domain/analytics";
import {
  ANALYTICS_VIEWS,
  formatClickCount,
  formatUtcDay,
  referrerHostLabel,
} from "@/src/frontend/analytics";

const VIEW_LABELS: Record<AnalyticsView, string> = {
  "1d": "1 day",
  "7d": "7 days",
  "30d": "30 days",
};

const chartConfig = {
  clicks: {
    label: "Clicks",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

/** Daily Clicks as an accessible chart, with the same numbers as text. */
export function AnalyticsPanel({
  analytics,
  view,
  shortCode,
}: {
  analytics: Analytics;
  view: AnalyticsView;
  shortCode: string;
}) {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const headingId = useId();
  const totalId = `${headingId}-total`;
  const chartId = `${headingId}-chart`;
  const tableId = `${headingId}-table`;
  const referrerId = `${headingId}-referrer`;
  const hasClicks = analytics.daily.some((day) => day.clicks > 0);

  return (
    <section aria-labelledby={headingId} className="mt-10 space-y-10">
      <div>
        <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
          Analytics
        </h2>
        <nav aria-label="Analytics View" className="mt-5 flex flex-wrap gap-2">
          {ANALYTICS_VIEWS.map((value) => (
            <Link
              key={value}
              href={`/dashboard/${encodeURIComponent(shortCode)}?view=${value}`}
              aria-current={value === view ? "page" : undefined}
              className={`inline-flex min-h-11 items-center border px-5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                value === view
                  ? "border-primary bg-primary font-semibold text-primary-foreground"
                  : "border-border bg-card hover:bg-muted"
              }`}
            >
              {VIEW_LABELS[value]}
            </Link>
          ))}
        </nav>
        <p aria-live="polite" className="sr-only">
          {`Showing the ${view} Analytics View.`}
        </p>
      </div>

      <section aria-labelledby={totalId}>
        <h3
          id={totalId}
          className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          Total Clicks
        </h3>
        <p className="mt-2 font-mono text-5xl font-semibold tracking-tight">
          {formatClickCount(analytics.totalClicks)}
        </p>
      </section>

      <section aria-labelledby={chartId}>
        <h3 id={chartId} className="text-lg font-semibold tracking-tight">
          Daily Clicks
        </h3>
        {hasClicks ? (
          <>
            <ChartContainer
              config={chartConfig}
              className="mt-5 min-h-[200px] w-full"
            >
              <BarChart accessibilityLayer data={analytics.daily}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatUtcDay}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tickFormatter={(value: number) => formatClickCount(value)}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label) =>
                        typeof label === "string" ? formatUtcDay(label) : label
                      }
                      formatter={(value) =>
                        formatClickCount(
                          typeof value === "number"
                            ? value
                            : Number(value ?? 0),
                        )
                      }
                    />
                  }
                />
                <Bar
                  dataKey="clicks"
                  fill="var(--color-clicks)"
                  isAnimationActive={!reduceMotion}
                />
              </BarChart>
            </ChartContainer>
            <section className="sr-only" aria-labelledby={tableId}>
              <h3 id={tableId}>Daily Clicks as numbers</h3>
              <table>
                <caption>UTC days and their Clicks</caption>
                <thead>
                  <tr>
                    <th scope="col">UTC day</th>
                    <th scope="col">Clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.daily.map((day) => (
                    <tr key={day.date}>
                      <th scope="row">{formatUtcDay(day.date)}</th>
                      <td>{formatClickCount(day.clicks)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        ) : (
          <output className="mt-5 block border border-border bg-card p-6 text-sm text-muted-foreground">
            No Clicks in this view yet.
          </output>
        )}
      </section>

      <section aria-labelledby={referrerId}>
        <h3 id={referrerId} className="text-lg font-semibold tracking-tight">
          Referrer hosts
        </h3>
        {analytics.byReferrerHost.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No referrer hosts in this view yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {analytics.byReferrerHost.map((entry) => (
              <li
                key={entry.host ?? "no-referrer"}
                className="flex min-h-11 items-center justify-between gap-4 py-3 text-sm"
              >
                <span className="break-all">
                  {referrerHostLabel(entry.host)}
                </span>
                <span className="font-mono">
                  {formatClickCount(entry.clicks)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
