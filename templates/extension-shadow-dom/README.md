# Template — Extensão com Shadow DOM

Starter para content scripts e overlays renderizados sobre páginas de terceiros sem injetar CSS global.

## Como usar em uma extensão (Manifest V3)
1. Fixe uma tag/release ou SHA do `precision-design-system` e copie `platforms/web/tokens-shadow.css`, `base.css` e `components.css` para `assets/precision/` na extensão.
2. Exponha os três CSS em `web_accessible_resources` no `manifest.json` apenas para os padrões de URL necessários.
3. No content script, passe os caminhos resolvidos com `chrome.runtime.getURL(...)` para `mountPrecisionOverlay({ stylesheets: [...] })` (veja `overlay.js`).
4. Mantenha `data-theme`, `data-accent` e `data-density` no elemento **host** do `ShadowRoot` e a classe `.precision-ui` na raiz interna.
5. **Segurança:** Shadow DOM isola estilos e estrutura visual, mas não é uma fronteira de segurança contra scripts maliciosos da página visitada. Nunca renderize HTML não confiável com `innerHTML`.

## Preview local
Após `npm run build` e `npm run preview`, abra `/templates/extension-shadow-dom/demo.html` para validar que os estilos agressivos da página host não vazam para o overlay nem vice-versa.
