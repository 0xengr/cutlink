# Landing page refresh

Status: ready-for-agent

## Problem Statement

Once the frontend was built, the home page was judged too simple and unattractive. It showed only an eyebrow, a short heading, one paragraph and the create form — no visual demonstration of the product, no structure below the form, and no sense of a designed product. Visitors met a plain page instead of understanding what Cutlink does at a glance.

## Solution

Keep `/` as a marketing landing page built with Exaggerated Minimalism inside the existing Swiss/minimal design system: an oversized headline, extreme white space, sharp grid, the same Geist fonts and the same single green accent. Show a before → after example of a **Long URL** becoming a **Short URL**, add a short value strip, a three-step "How it works" section and a final call to action. Move the working create form to `/create`, keep the one-time claim notice on `/` with a direct link to the dashboard, and leave all backend endpoints unchanged. ADR 0010 records why this reverses the earlier "no marketing landing page" decision.

## User Stories

1. As a visitor, I want to land on a page that looks designed rather than like a starter template, so that I trust the product.
2. As a visitor, I want a large, confident headline, so that I understand the product in one glance.
3. As a visitor, I want to see a **Long URL** change into a **Short URL**, so that I understand the result before using the tool.
4. As a visitor, I want the example clearly marked as an example, so that I do not think it is a real **Link**.
5. As a visitor, I want the **Short code** shown in monospace and green, so that it reads as the result of the change.
6. As a visitor, I want one clear primary call to action, so that I know where to start.
7. As a visitor, I want the call to action to open the create tool, so that I can act immediately.
8. As a visitor, I want a short value statement, so that I know what problem the product solves.
9. As a visitor, I want three short steps explaining how it works, so that I can predict the effort involved.
10. As a visitor, I want a final call to action at the end of the page, so that I can act after reading.
11. As a visitor who just signed up, I want the one-time claim notice with a direct link to my dashboard, so that I can find the claimed **Link**.
12. As a visitor who signed in earlier, I want no claim notice, so that the page is not cluttered by an old hint.
13. As a visitor, I want to create a **Link** at a dedicated address, so that the marketing page and the tool stay separate.
14. As a visitor, I want the create form and result card to behave exactly as before, so that moving them breaks nothing.
15. As a visitor, I want the header "Create" link to reach the tool, so that navigation still works.
16. As an **Owner**, I want the header "Dashboard" link unchanged, so that I can still reach my **Links**.
17. As a visitor on a phone, I want the hero and example to reflow into one column, so that nothing is cut off.
18. As a visitor on a large screen, I want the hero to use two columns, so that the page feels deliberate.
19. As a visitor, I want a subtle reveal on first load, so that the page feels alive.
20. As a visitor who prefers reduced motion, I want the reveal replaced by the static final state, so that I am not uncomfortable.
21. As a keyboard user, I want every link reachable and visibly focused, so that I can navigate without a mouse.
22. As a screen-reader user, I want decorative icons hidden and headings in order, so that the page makes sense.
23. As a visitor, I want text contrast to meet WCAG AA, so that the page is readable.
24. As a maintainer, I want no new dependency, so that the bundle stays small.
25. As a maintainer, I want no backend change, so that every existing endpoint and status code keeps working.
26. As a maintainer, I want the marketing components grouped separately from the link components, so that their roles stay clear.
27. As a maintainer, I want typechecking, linting, tests and a production build to pass, so that the app deploys cleanly.

## Implementation Decisions

- **Design**: Exaggerated Minimalism extends the accepted Minimalism & Swiss Style tokens — oversized type with a fluid size range, heavy weight, tight tracking, extreme white space, sharp edges, high contrast. Keep the Geist Sans and Geist Mono pair, the off-white page, near-black ink and the single deep green accent (`#15803D`). No gradients, heavy shadows, new fonts or new colours. ADR 0010 records the route reversal.
- **Landing page**: the root page is a server-rendered marketing page made of a full-bleed hero, a value strip, a three-step "How it works" section and a dark final call-to-action band. The hero contains an eyebrow, the headline "Shorten anything." with a space between the two words, one supporting line and a primary link to the create tool. No testimonials, pricing, badges or feature grid.
- **Before → after visual**: an illustrative card, labelled as an example, showing a muted **Long URL** and an arrow pointing to a monospace **Short URL** and **Short code**, both in green. It creates or reads nothing.
- **Claim notice**: the one-time notice stays on the root page as a slim bar above the hero and gains a direct link to the dashboard. The existing signup claim redirect is unchanged.
- **Create tool**: the existing create form and result card move to a dedicated public route with a short heading and one help line. Their behavior, validation, message mapping and **Link** result fields are unchanged. Header navigation's "Create" link points there; "Dashboard" is unchanged. Signed-in visitors are not redirected away from the marketing page.
- **Copy**: headlines and steps stay conversational; labels and explanations use the glossary words **Long URL**, **Short URL**, **Short code**, **Link** and **Click** exactly. Avoid extra labels that do not carry information.
- **Motion**: a short CSS reveal on first load for the hero and example, with a static final state under `prefers-reduced-motion`. No continuous or scroll-triggered animation. The existing save spinner stays as it is.
- **Accessibility**: WCAG AA contrast, visible focus rings, keyboard access to every link, semantic heading order, hidden decorative icons, 44px touch targets, and verification at 375, 768, 1024 and 1440 px with no horizontal scroll.
- **Scope boundary**: no API, schema, auth or storage changes; no new data-fetching, form or chart library.

## Testing Decisions

- A good test observes external behavior through a public interface with an independent expected value. It does not assert on implementation details.
- Seams confirmed in the grill: no new test seam for this change. The work is page markup, styling and routing, so there are no pure helpers to add to the existing Bun test suite.
- Prior art: the existing 129 tests continue to cover the API and frontend helper seams; they must stay green.
- Verification is manual at 375, 768, 1024 and 1440 px, plus keyboard-only navigation and a reduced-motion check.
- Quality gate: `bun run typecheck`, `bun run test` and `bun run build` pass; Biome is clean on all changed files.

## Out of Scope

Backend changes, new endpoints, a separate claim page, auto-redirecting signed-in visitors, dark-mode toggle, custom **Short code** names, testimonials, pricing, badges, feature grids, kinetic typography, new dependencies, DOM component tests, and changes to the stored **Click Event** shape.

## Further Notes

- ADR 0010 supersedes the spec decision "No marketing landing page" in the earlier frontend spec; the two documents should be read together.
- The spec is written before any implementation work for this change.
