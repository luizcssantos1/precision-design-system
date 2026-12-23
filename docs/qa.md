# Browser QA e regressão visual

## Execução local
Requer Node 22+ e Python 3. As ferramentas de QA são dependências de desenvolvimento, não fazem parte do CSS distribuído.

    npm ci
    npx playwright install chromium
    npm run build
    npm run test:browser -- --update-snapshots

As versões exatas (incluindo dependências transitivas) ficam travadas em `package-lock.json` e são instaladas com `npm ci` no CI para garantir reprodutibilidade.

## Cobertura
- 2 temas × 4 accents × 3 densidades × 2 perfis de viewport (desktop e mobile em Chromium): 48 casos com CSS computado, overflow horizontal, tamanho de controle e Axe (regras WCAG A/AA selecionadas).
- Interações (botões, checkbox/radio, switch, abas por teclado, `<dialog>` nativo com Axe aberto e retorno de foco), estados assíncronos, foco por teclado, `prefers-reduced-motion`, `forced-colors: active` e reflow em 320px (WCAG 1.4.10).
- Templates (`templates/web-app/` e isolamento Shadow DOM em `templates/extension-shadow-dom/demo.html`) e página gerada de referência de tokens (`/tokens.html`).
- 20 screenshots `@visual`: 16 do playground (2 temas × 4 accents × 2 perfis) + 4 dos templates (Web App e Shadow DOM × 2 perfis), com tolerância de 0,1% de pixels.
- PR: os testes funcionais, Axe, reflow e `forced-colors` rodam primeiro de forma estrita (falha bloqueia o `build`). Em seguida, o runner captura a referência `@visual` a partir do commit-base do PR e compara com a versão em análise; quando há diferença visual, gera aviso, resumo no workflow e artefato para revisão humana sem pular o `build`.
- Push, manual e tag: capturas de referência da versão corrente, sem alegar comparação histórica. Os relatórios e imagens ficam em Artifacts durante 14 dias.
- Não representa certificação WCAG, suporte a todos os browsers nem testes de hardware Android.

## Pages
Em Settings → Pages → Build and deployment → Source, selecione GitHub Actions. Rode Design System - CI manualmente na main com publish_pages marcado. Para deploy automático a cada push aprovado, defina a variável de repositório PRECISION_PAGES com valor true em Settings → Secrets and variables → Actions → Variables. O deploy não roda em PRs. Caso a configuração ainda não exista, os testes e builds continuam sem publicar.
