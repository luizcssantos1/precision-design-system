# Precision Design System — repository instructions

- Treat tokens/design.json as canonical. Modify it, then run npm run generate, npm test and npm run build. Never hand-edit generated CSS/XML.
- Read docs/design-guide.md, docs/accessibility.md and docs/integration.md before changing UI.
- Keep tokens framework-independent; use semantic roles and scoped CSS. Use text-on-accent for filled buttons and accent-text for links. Do not use decorative borders as the only necessary control outline.
- Keep a consistent 4px spacing scale, tabular metrics, accessible interaction states, keyboard access, touch targets and reduced-motion support.
- Never inject global UI styles into visited pages from extension content scripts. Use Shadow DOM or an isolated extension page.
- Prefer native dp/sp and controls on Android. Do not change app behavior or storage as part of styling.
- Add tests for new tokens, themes and supported states. Document limitations and exceptions. Pin consumed versions; do not silently change every project when this repository changes.
- Avoid dependencies unless justified; no external font or script requests by default.

- For web UI changes, install QA dev dependencies and run npm run build and npm run test:browser. Compare PR-base screenshots; document and review intentional visual diffs. See docs/qa.md.

## Continuidade operacional
Antes de alterar ou executar processos, consulte [docs/OPERATIONS.md](docs/OPERATIONS.md), README e instruções específicas deste projeto. Confira branch, CI, pré-requisitos, contas e permissões. Em cada alteração operacional, atualize no mesmo commit a finalidade, responsável/identidade, ambiente, comandos ou inputs, critérios de sucesso, evidência datada, riscos/custo, falha/rollback e autorizações. Não confunda código com implantação ou teste real. Não versionar valores de secrets, chaves privadas, logs sensíveis ou dados pessoais; não ampliar privilégios nem publicar/contratar sem autorização.
