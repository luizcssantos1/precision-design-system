## Changes
Describe the design/token change and affected platforms.

## QA
- [ ] `tokens/design.json` is the source of truth; `npm run generate` / `npm run check` pass.
- [ ] `npm test` and `npm run build` pass.
- [ ] `npm run test:browser` passes (48 theme/accent/density combinations, Axe, keyboard, reduced motion, templates).
- [ ] PR-base visual diffs reviewed and intentional visual changes documented below.
- [ ] Relevant dark/light, accents, densities, zoom/reflow and touch targets reviewed.
- [ ] No unscoped host-page CSS; no breaking Android resource rename without migration.
- [ ] Version alignment, `CHANGELOG.md` and consumer migration notes updated if needed.

## Screenshots / visual diffs / limitations
