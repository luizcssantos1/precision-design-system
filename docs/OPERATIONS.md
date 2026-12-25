# Manual operacional — Precision Design System

Revisão: 25/12/2026. Base: documentação versionada consultada. Confira HEAD, CI e configuração vigente antes de agir. Não registre valores de secrets, chaves ou dados pessoais. Em cada mudança, atualize este manual com finalidade, executor, ambiente, pré-requisitos, comando, saída esperada, autorização, falhas, rollback e evidência. Estados documentados não equivalem a validação ao vivo.

## Identidades
Mantenedor: altera contrato de tokens e aprova versões. Consumidor web, extensão ou Android: copia recursos de commit/release fixado; nenhuma alteração automática nos consumidores. GitHub Actions: testes, Browser QA Chromium/Axe, build, release tarball + SHA256 e Pages opt-in. Sem conta runtime ou secret necessário documentado.

## Processos
| ID | Por quê | Como | Evidência |
|---|---|---|---|
| PDS-01 | Alterar design | Editar tokens/design.json; npm run generate; revisar CSS/XML gerados | npm run check detecta stale, commit fonte e derivados juntos |
| PDS-02 | Testar | Node22+ (CI24), instalar dependências de dev conforme lockfile, npm test; npm run build | testes token/contraste/schema; dist/ |
| PDS-03 | Visualizar | npm run preview com Python3; localhost:8080/playground/ | temas/acentos/densidades, dados fictícios |
| PDS-04 | Integrar web | Copiar platforms/web/tokens.css, base.css, components.css nessa ordem, usar .precision-ui e data-theme/accent/density | Layout e acessibilidade no consumidor |
| PDS-05 | Integrar extensão/Android | tokens-shadow.css em ShadowRoot; Android resources em platforms/android/res; docs/integration.md | Recursos fixados e teste nativo |
| PDS-06 | CI/release | ci.yml push/PR main; tag vX.Y.Z alinhada ao pacote somente após CI e autorização | Chromium/Axe, tarball + SHA256 |
| PDS-07 | Pages | Settings > Pages > GitHub Actions; CI publish_pages ou PRECISION_PAGES=true após aprovação | Playground e tokens.html, conferir links/reflow |

Falha: comparar fontes e derivados, regenerar e revisar diffs; reverter regressão com nova versão, não substituir tag. Não editar derivados isoladamente. Contraste automatizado não certifica WCAG. Consulte [integração](integration.md), [QA](qa.md), [acessibilidade](accessibility.md), AGENTS.md e CHANGELOG.md. Navegadores adicionais e Android aapt2 são pendências. Sem mudança de runtime.