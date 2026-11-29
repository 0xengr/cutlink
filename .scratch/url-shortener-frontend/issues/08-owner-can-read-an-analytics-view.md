# 08: Owner can read an Analytics View

**What to build:** An **Owner** can see how a **Link** is used: a prominent total **Click** count, daily **Click Event** counts as an accessible shadcn bar chart with a text alternative, and referrer hosts with their counts. The chosen **Analytics View** lives in the page address so it can be shared or reloaded.

**Blocked by:** 06 — Owner can open a Link detail and edit its Long URL

**Status:** resolved

- [x] Tabs select 1d, 7d or 30d through a `view` query value in the detail page address.
- [x] A missing or unknown value falls back to 7d in the UI, while the API always receives a valid view.
- [x] The stored total **Click** count is shown prominently.
- [x] Daily **Click Event** counts use a shadcn bar chart with `accessibilityLayer`, a fixed minimum height and the existing chart colour token, following ADR 0008.
- [x] A text table presents the same daily numbers for screen readers.
- [x] UTC days are shown zero-filled, including today.
- [x] Referrer hosts appear as a labelled count list, with a clear label for a missing host.
- [x] A **Link** with no **Clicks** in the chosen view shows an explicit empty message instead of a blank chart.
- [x] Typechecking, linting, tests and a production build pass.
