# Changelog

## 0.2.0
### Breaking / Migration
- `.tabular-nums` in `platforms/web/base.css` now applies only `font-variant-numeric: tabular-nums` instead of forcing monospace. Consumers that want monospace tabular telemetry should use `class="font-mono tabular-nums"`.

### Added
- `status-danger-hover-bg` token (`#4a1f25` dark / `#fdd5d5` light) and automated contrast audit (`>= 4.5:1`), WCAG 1.4.11 non-text contrast audit (`>= 3:1`) for `accent-primary`, and alpha-composited translucent contrast checks for `bg-glass` and `accent-subtle` across all opaque surfaces.
- Zero-dependency structural/format schema validation for `tokens/design.json` and version synchronization checks in `tests/tokens.test.mjs`.
- Explicit `[data-theme="dark"]` / `[data-theme="dark"][data-accent="..."]` and Shadow DOM `:host(...)` selectors supporting nested dark/light subtrees.
- Android `#AARRGGBB` translucent color exports (`precision_border_subtle`, `precision_border_strong`, `precision_bg_glass`, `precision_*_accent_subtle`, `precision_*_accent_border`) and dynamic mobile `dimens.xml` generation from `densities.mobile` (including `precision_mobile_control_height`).
- Utility classes `.font-mono`, `.sr-only` (`base.css`), `.field-error`, full semantic `.feedback` variants (`--success`, `--warning`, `--error`, `--info`), accessible `.choice` (checkbox/radio), `.switch`, keyboard-navigable `.tabs`, and native `<dialog class="dialog">` styles (`components.css`).
- Build-generated HTML token reference and live contrast audit page (`dist/tokens.html` via `scripts/tokens-page.mjs`).
- Starter templates in `templates/` for Web App, Shadow DOM extension overlay, and native Android Java XML, plus automated Playwright/Axe, `@visual` and XML reference tests.
- Browser QA coverage for 320px reflow (WCAG 1.4.10), `forced-colors: active` emulation, `/tokens.html`, and open `<dialog>` Axe checks.
- Reproducible QA dependency installation (`package-lock.json`, `npm ci` in CI) and Dependabot configuration for npm and GitHub Actions.

### Changed
- `.button--primary:hover` now transitions and updates `border-color` together with `background`; `.button--danger:hover` uses `--status-danger-hover-bg`.
- `.stack` (`base.css`) now uses `align-content: start` to avoid vertical stretching inside uneven `.bento-grid` cards.
- Synchronized `docs/design-guide.en.md` to full 7-section parity with `docs/design-guide.md`.
- Split strict functional/Axe/reflow/forced-colors QA from PR visual diff review in `.github/workflows/browser.yml` so intentional visual changes surface warnings/artifacts without skipping `build`.
- Updated `docs/integration.md`, `docs/accessibility.md`, `docs/qa.md`, `README.md`, and `.github/pull_request_template.md`.

## 0.1.0
- Establish Precision Minimalism guide in PT-BR and English.
- Unify theme, accent and density tokens in JSON.
- Generate web CSS, isolated Shadow DOM tokens and Android color/dimension resources.
- Improve text, status, focus and control-border contrast; align spacing and density scales.
- Scope base styles and add initial buttons, cards, inputs, badges and feedback.
- Add reference playground, CI/build, versioned release workflow and agent instructions.
- Add Playwright Chromium QA, Axe scans, PR-base visual comparison, and opt-in GitHub Pages publication. Full native widgets, npm registry publication and full accessibility audit are not included yet.
