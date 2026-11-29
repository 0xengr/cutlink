# shadcn chart with Recharts v3 for analytics

The frontend draws the daily **Click** counts in an **Analytics View** with the shadcn chart component, which adds Recharts v3 as a client dependency, instead of a hand-built SVG chart. We chose it because it gives keyboard and screen-reader access through `accessibilityLayer`, reuses the existing `--chart-1` tokens, and stays on a maintained upgrade path; the cost is a larger client bundle. Consequence: the chart is a client component and must keep a minimum height so Recharts can measure it before render.
