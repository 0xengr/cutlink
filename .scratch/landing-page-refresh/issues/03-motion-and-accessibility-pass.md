# 03: Motion and accessibility pass

**What to build:** The new marketing page feels alive without sacrificing accessibility or responsive behaviour, and the whole change meets the project quality gate.

Blocked by: 02 — Marketing landing page at root

Status: ready-for-agent

- [ ] Hero and example use a short CSS reveal with a static final state under `prefers-reduced-motion`; there is no continuous or scroll-triggered animation.
- [ ] Text meets WCAG AA contrast and every link is reachable with a visible focus ring.
- [ ] Decorative icons are hidden from screen readers and headings follow a sensible order.
- [ ] Layout is verified at 375, 768, 1024 and 1440 px with no horizontal scroll.
- [ ] Touch targets meet the 44px baseline.
- [ ] No new dependency was added.
- [ ] Typechecking, tests and a production build pass; Biome is clean on all changed files.
