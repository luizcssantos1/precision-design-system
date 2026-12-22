# Template — Web App

Starter HTML/CSS/JS sem dependências externas para dashboards e aplicações web.

## Como usar em um projeto
1. Fixe uma tag/release ou SHA do `precision-design-system`.
2. Copie `platforms/web/tokens.css`, `base.css` e `components.css` para o diretório de assets do projeto (ex.: `vendor/precision/`).
3. Copie `index.html`, `app.css` e `app.js` e ajuste os caminhos dos `<link rel="stylesheet">` para sua cópia local, mantendo a ordem `tokens.css` → `base.css` → `components.css` → `app.css`.
4. Configure `data-theme`, `data-accent` e `data-density` no elemento `<html>` junto com `class="precision-ui"`.
5. Registre no README do consumidor: versão/SHA, tema, accent, densidade e eventuais exceções.
