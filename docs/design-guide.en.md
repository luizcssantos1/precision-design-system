# Precision Minimalism — Design Guide v0.2.0

English reference aligned with the Portuguese guide (`docs/design-guide.md`). The canonical source of token values is `tokens/design.json`.

## 1. Aesthetic direction
- **Craft Dark (web default):** layered obsidian/zinc surfaces, subtle 1px borders, focus on content. Visual references: Linear, Raycast and Vercel.
- **Swiss Clean (light):** disciplined typography, breathing room, legibility. Visual references: Stripe, Notion and Apple.
- **Modular Bento & Telemetry:** modular cards where useful; tabular numbers for clocks, tables and metrics.

Avoid pure black as a full-page background, neon gradients, excessive glassmorphism and heavy shadows in dark mode. Lucide (1.75px stroke) is the suggested icon set; consistent native icons are acceptable on Android. Do not mix icon sets in the same interface. Never use icon-only controls without accessible names.

## 2. Six pillars
1. 90/9/1 is an aesthetic guideline, not a rigid accessibility rule: neutrals dominate; accent marks primary actions, selection and focus. Error states and data visualization take priority over the ratio.
2. In dark mode, step luminance upward from Canvas → Surface → Elevated → Hover; use subtle decorative borders and higher-contrast borders on controls.
3. Concentric radii apply only to genuinely nested visual contours: `max(0, outer radius - inset)`. Do not force them on every card child.
4. Clocks, counters and metrics use `tabular-nums`; monospace (`font-mono`) is for technical data and telemetry, not all copy.
5. Spacing and control heights follow a 4px grid; borders and radii keep dedicated scales (1px border, radii 4/6/10/16/20px).
6. Restrained motion, 150–220ms, `ease-out`; subtle click feedback and clear focus rings. Honor `prefers-reduced-motion` and never rely on animation to convey information.

## 3. Tokens
Do not duplicate hex colors inside components. `tokens/design.json` defines common tokens, `dark`/`light` themes, `blue`/`emerald`/`amber`/`mono` accents and three densities. Web CSS and Android XML are generated, never hand-edited. Use `accent-text` for links and text on surfaces, `text-on-accent` for filled controls, `border-focus` for focus outlines and `border-control` for required control boundaries.

Default accent is `blue`; `emerald` suits productivity tools, `amber` industrial/QA tools, and `mono` portfolios. `amber` is standardized at `#f59e0b` in dark mode with a darker variant (`#92400e`) in light mode. Semantic status colors are independent from accents. Always pair color with text or icons for status.

## 4. Typography
Inter/Geist with system fallbacks; JetBrains Mono/Geist Mono for telemetry. No external fonts are downloaded automatically. Headings use semibold weight (`600`), `-0.025em` tracking and `1.15` line-height. Body copy is `14px` (`0.875rem`) in desktop apps, `16px` (`1rem`) on mobile/landing pages, and `13px` (`0.8125rem`) in compact density. Labels are `12px` (`0.75rem`) when legible, with `500` weight. Use `rem` on the web and `sp` on Android. Never block zoom or system text scaling.

## 5. Components
- **Buttons:** primary uses validated accent and `text-on-accent`; secondary/ghost; danger uses semantic status text, background and hover tokens. Support `hover`, `active`, `focus-visible` and `disabled`. Gate destructive actions with proportional confirmation.
- **Cards:** surface fill, subtle border, `16px` radius, padding driven by density. Apply hover states only when interactive; actionable cards must use real interactive semantics.
- **Inputs & selection:** `border-control` outline, persistent labels, visible focus, errors wired via `aria-describedby` and `aria-invalid` (`.field-error`). Checkboxes/radios (`.choice`) and switches (`.switch` with `role="switch"`) preserve minimum touch targets and `forced-colors` contrast.
- **Tabs (`.tabs`, `.tab-list`, `.tab`):** `role="tablist"`/`tab`/`tabpanel`, active styling with `--accent-subtle`, `--accent-text` and `--accent-primary` indicator, plus keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Overlays & dialogs:** solid surface fallback with optional subtle blur. Prefer native `<dialog class="dialog">` with `showModal()`, `Escape` dismissal, focus restoration and `aria-labelledby`. Visual classes alone do not implement dialog behavior.
- **Feedback & async states:** semantic banners `.feedback--success`, `.feedback--warning`, `.feedback--error` and `.feedback--info`; content-shaped skeletons when appropriate, screen-reader loading text, empty states with guidance/actions, and error states with retry when possible. Do not fake loading for instant actions.

## 6. Layout and density
- **Comfortable:** `24px` card padding, `16px` grid gap, `40px` controls (`44px` touch target).
- **Compact:** `12px` card padding, `8px` grid gap, `36px` controls (`44px` touch target).
- **Mobile:** `16px` card padding, `12px` grid gap, `48px` controls (`48px` touch target; `48dp` on Android).

Compact density never justifies shrinking touch targets on coarse pointers. Maximum content width is `1200px`; adapt layout to context. Use responsive grids, support 200% zoom and 320px reflow, and preserve logical reading order.

## 7. PR/QA checklist
- [ ] Semantic tokens used and design-system version documented.
- [ ] 4px spacing scale and appropriate radii applied; tabular numerals used for metrics/clocks.
- [ ] Primary CTAs and statuses distinguishable without relying on color alone.
- [ ] `hover`, `active`, `focus-visible`, `disabled` and relevant async states implemented.
- [ ] Keyboard navigation, screen readers, reduced motion, `forced-colors`, 200% zoom, 320px reflow and touch targets verified.
- [ ] All supported themes/accents, contrast ratios and horizontal overflow checked.
- [ ] In browser extensions, isolate content-script styles inside Shadow DOM (`tokens-shadow.css`).
- [ ] Document justified exceptions; never trade accessibility for aesthetics.
