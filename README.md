# Precision Design System

**[Manual operacional / Operations handbook](docs/OPERATIONS.md)** — contas, responsabilidades, processos, execução, validação e recuperação.

[![CI](https://github.com/luizcssantos1/precision-design-system/actions/workflows/ci.yml/badge.svg)](https://github.com/luizcssantos1/precision-design-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A framework-agnostic, cross-platform design foundation focused on Precision Minimalism, accessibility and developer experience.

**v0.2.0 — Foundation & Starters.** Craft Dark, Swiss Clean and Modular Bento & Telemetry. Uma identidade visual compartilhada para dashboards, extensões, portfólios e Android. Sem dependências externas no núcleo.

Live playground (GitHub Pages): https://luizcssantos1.github.io/precision-design-system/ · [Token reference](https://luizcssantos1.github.io/precision-design-system/tokens.html)

## Quick start

Requires Node.js 22+ (CI uses Node.js 24). No runtime npm dependencies. Browser QA uses development-only Playwright and Axe.

```bash
npm test
npm run build
npm run preview
```

Open http://localhost:8080/playground/ in your browser. The preview command uses Python 3; any static HTTP server works. The playground demonstrates 2 themes, 4 accents, 3 densities and basic components, with fictional data.

## Use in a web project

Copy the three files under platforms/web/ (tokens.css, base.css, components.css) from a pinned release or commit. Load them in that order and configure the same root:

```html
<html class="precision-ui" data-theme="dark"
      data-accent="blue" data-density="comfortable">
```

For extension content scripts, use tokens-shadow.css and load styles inside a ShadowRoot. For Android, use generated resources under platforms/android/res; they follow the Android day/night configuration. See [integration guide](docs/integration.md) and [starter templates](templates/README.md).

## Source of truth

- [Design guide — PT-BR](docs/design-guide.md) · [English](docs/design-guide.en.md)
- [Canonical tokens](tokens/design.json) · [Accessibility](docs/accessibility.md)
- [Integration](docs/integration.md) · [Templates](templates/README.md) · [Agent instructions](AGENTS.md) · [Changelog](CHANGELOG.md)

Edit tokens/design.json, run npm run generate and commit the generated CSS/XML. npm run check detects stale outputs. The automated tests verify token contrast, theme/variant consistency, spacing, version alignment, template references and generated files. npm run build creates dist/ with web/Android resources, docs, templates and playground.

## CI/CD
Push and pull request to main trigger token tests, Chromium/Axe Browser QA and a distributable build artifact. A version tag (vX.Y.Z) triggers a separate release workflow with the same tests and build, checks the package version and publishes a versioned tarball plus SHA-256. No registry publication or secrets required. Create a release tag only after CI passes on main. Browser QA is required for distribution and releases. GitHub Pages publication is opt-in: choose GitHub Actions in Settings → Pages, then run CI with publish_pages enabled; set repository variable PRECISION_PAGES=true for automatic deploys. See [Browser QA and Pages](docs/qa.md).

## Roadmap
- v0.1: canonical tokens, guide, basic CSS components, native resource exports, CI and local playground.
- v0.2: nested dark/light selectors, Android `#AARRGGBB` translucent colors and dynamic mobile `dimens.xml`, translucent contrast audit, JSON schema validation, expanded accessible components (`feedback` variants, checkbox/radio/switch, tabs, `<dialog>`), starter templates (Web App, Shadow DOM, Android XML), synced EN guide, build-generated token reference page (`/tokens.html`), 320px reflow & `forced-colors` QA, and reproducible QA lockfile.
- Next: Android interaction states (color state lists, ripple, `aapt2` CI validation), multi-browser QA (Firefox/WebKit), and adoption across individual projects.
- v1: stable versioned contracts, final CSS token naming/prefix policy (including `--text-*` disambiguation aliases) and migration guide.

The contrast checks are not full WCAG conformance; browser interaction, visual and native Android validation are still required. No consumer project is modified automatically.

MIT.
