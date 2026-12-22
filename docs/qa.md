# Browser QA e regressão visual

## Execução local
Requer Node 22+ e Python 3. As ferramentas de QA são dependências de desenvolvimento, não fazem parte do CSS distribuído.

    npm install
    npx playwright install chromium
    npm run build
    npm run test:browser -- --update-snapshots

A pipeline instala versões diretas exatas, mas o lockfile de dependências transitivas ainda precisa ser gerado/commitado após a primeira instalação validada; até lá a instalação não é inteiramente reproduzível.

## Cobertura
- 2 temas × 4 accents × 3 densidades × 2 perfis de viewport (desktop e mobile em Chromium): 48 casos com CSS computado, overflow horizontal, tamanho de controle e Axe (regras WCAG A/AA selecionadas).
- Interações, estados assíncronos, foco por teclado e reduced motion nos dois perfis.
- 16 screenshots: 2 temas × 4 accents × 2 perfis, com tolerância de 0,1% de pixels.
- PR: o runner captura a referência a partir do commit-base do PR, com o mesmo navegador e ambiente, depois compara a versão em análise. A mudança visual intencional requer revisão dos diffs e aprovação humana; não atualize a referência silenciosamente. A checagem não foi configurada como proteção obrigatória de branch.
- Push, manual e tag: capturas de referência da versão corrente, sem alegar comparação histórica. Os relatórios e imagens ficam em Artifacts durante 14 dias.
- Não representa certificação WCAG, suporte a todos os browsers nem testes de hardware Android.

## Pages
Em Settings → Pages → Build and deployment → Source, selecione GitHub Actions. Rode Design System - CI manualmente na main com publish_pages marcado. Para deploy automático a cada push aprovado, defina a variável de repositório PRECISION_PAGES com valor true em Settings → Secrets and variables → Actions → Variables. O deploy não roda em PRs. Caso a configuração ainda não exista, os testes e builds continuam sem publicar.
