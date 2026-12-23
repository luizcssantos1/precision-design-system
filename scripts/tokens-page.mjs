import { toAndroidColor } from './generate.mjs';
import { audit } from './contrast.mjs';

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function swatch(color) {
  const isColor = /^#[0-9a-f]{6}$/i.test(color) || /^rgba\(/i.test(color);
  if (!isColor) return '<span class="text-xs text-muted">—</span>';
  return `<span class="token-swatch" style="background:${esc(color)}" aria-hidden="true"></span>`;
}

export function renderTokensPage(d) {
  const contrastResults = audit(d);
  const passingCount = contrastResults.filter((r) => r.ratio >= r.min).length;
  const minRatio = Math.min(...contrastResults.map((r) => r.ratio));

  const themeRows = Object.keys(d.themes.dark)
    .map((key) => {
      const dark = d.themes.dark[key];
      const light = d.themes.light[key];
      const android = toAndroidColor(dark) ? `precision_${key.replaceAll('-', '_')}` : '—';
      return `<tr>
        <td><code class="font-mono">--${esc(key)}</code></td>
        <td><span class="swatch-cell">${swatch(dark)}<code class="font-mono">${esc(dark)}</code></span></td>
        <td><span class="swatch-cell">${swatch(light)}<code class="font-mono">${esc(light)}</code></span></td>
        <td><code class="font-mono text-xs">${esc(android)}</code></td>
      </tr>`;
    })
    .join('\n');

  const accentCards = Object.entries(d.accents)
    .map(([name, variants]) => {
      const rows = Object.keys(variants.dark)
        .map((key) => {
          const dark = variants.dark[key];
          const light = variants.light[key];
          return `<tr>
            <td><code class="font-mono">--${esc(key)}</code></td>
            <td><span class="swatch-cell">${swatch(dark)}<code class="font-mono">${esc(dark)}</code></span></td>
            <td><span class="swatch-cell">${swatch(light)}<code class="font-mono">${esc(light)}</code></span></td>
          </tr>`;
        })
        .join('\n');
      return `<article class="surface-card stack">
        <div class="cluster">
          <h3>${esc(name)}</h3>
          <span class="badge">accent="${esc(name)}"</span>
        </div>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Tokens do accent ${esc(name)}">
          <table class="data-table">
            <caption class="sr-only">Valores dark e light do accent ${esc(name)}</caption>
            <thead><tr><th scope="col">Token</th><th scope="col">Dark</th><th scope="col">Light</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>`;
    })
    .join('\n');

  const spacingRows = Object.entries(d.common)
    .filter(([k]) => k.startsWith('space-'))
    .map(([k, v]) => `<tr>
      <td><code class="font-mono">--${esc(k)}</code></td>
      <td class="font-mono tabular-nums">${esc(v)}</td>
      <td class="font-mono tabular-nums">${esc(v.replace('px', 'dp'))}</td>
      <td><span class="space-bar" style="width:${esc(v)}" aria-hidden="true"></span></td>
    </tr>`)
    .join('\n');

  const commonRows = Object.entries(d.common)
    .filter(([k]) => !k.startsWith('space-'))
    .map(([k, v]) => `<tr>
      <td><code class="font-mono">--${esc(k)}</code></td>
      <td><code class="font-mono">${esc(v)}</code></td>
    </tr>`)
    .join('\n');

  const densityRows = Object.entries(d.densities)
    .map(([name, vals]) => `<tr>
      <td><code class="font-mono">${esc(name)}</code></td>
      <td class="font-mono tabular-nums">${esc(vals['card-padding'])}</td>
      <td class="font-mono tabular-nums">${esc(vals['grid-gap'])}</td>
      <td class="font-mono tabular-nums">${esc(vals['control-height'])}</td>
      <td class="font-mono tabular-nums">${esc(vals['touch-target'])}</td>
      <td class="font-mono tabular-nums">${esc(vals['font-body'])}</td>
    </tr>`)
    .join('\n');

  const contrastRows = contrastResults
    .map((r) => {
      const pass = r.ratio >= r.min;
      const badgeClass = pass ? 'badge--success' : 'badge--danger';
      return `<tr>
        <td>${esc(r.name)}</td>
        <td class="font-mono tabular-nums">${r.ratio.toFixed(2)}:1</td>
        <td class="font-mono tabular-nums">${r.min.toFixed(1)}:1</td>
        <td><span class="badge ${badgeClass}">${pass ? 'PASS' : 'FAIL'}</span></td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="pt-BR" class="precision-ui" data-theme="dark" data-accent="blue" data-density="comfortable">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Precision Design System — Referência de Tokens v${esc(d.version)}</title>
  <link rel="stylesheet" href="./platforms/web/tokens.css">
  <link rel="stylesheet" href="./platforms/web/base.css">
  <link rel="stylesheet" href="./platforms/web/components.css">
  <style>
    body { margin: 0; }
    .hero { display: grid; gap: var(--space-3); padding-block: var(--space-6); }
    .hero p { margin: 0; }
    .swatch-cell { display: inline-flex; align-items: center; gap: var(--space-2); }
    .token-swatch {
      display: inline-block; flex: none;
      width: var(--space-5); height: var(--space-5);
      border-radius: var(--radius-xs); border: 1px solid var(--border-control);
    }
    .space-bar {
      display: inline-block; height: var(--space-3);
      border-radius: var(--radius-xs); background: var(--accent-primary);
      max-width: 100%;
    }
    .data-table code { overflow-wrap: anywhere; }
  </style>
</head>
<body>
  <main class="container stack">
    <header class="hero">
      <div class="cluster">
        <span class="font-mono text-xs text-secondary">PRECISION / TOKEN REFERENCE</span>
        <span class="badge">v${esc(d.version)}</span>
      </div>
      <h1>Referência de tokens e contraste</h1>
      <p class="text-secondary">Gerada automaticamente a partir de <code class="font-mono">tokens/design.json</code> e <code class="font-mono">scripts/contrast.mjs</code>.</p>
      <div class="cluster">
        <a href="./">Voltar ao playground</a>
        <button type="button" class="button button--ghost" id="toggle-theme" aria-pressed="false">Alternar para Swiss Clean</button>
      </div>
    </header>

    <section class="bento-grid" aria-label="Resumo da auditoria">
      <article class="surface-card stack">
        <span class="text-secondary">Tokens comuns</span>
        <span class="metric">${Object.keys(d.common).length}</span>
        <span class="text-xs text-muted">Tipografia, grade 4px, raios e motion</span>
      </article>
      <article class="surface-card stack">
        <span class="text-secondary">Temas e accents</span>
        <span class="metric">${Object.keys(d.themes).length} × ${Object.keys(d.accents).length}</span>
        <span class="text-xs text-muted">${Object.keys(d.densities).length} densidades suportadas</span>
      </article>
      <article class="surface-card stack">
        <span class="text-secondary">Auditoria de contraste</span>
        <span class="metric">${passingCount}/${contrastResults.length}</span>
        <span class="text-xs"><span class="badge badge--success">Mínimo ${minRatio.toFixed(2)}:1</span></span>
      </article>
    </section>

    <section class="surface-card stack" aria-labelledby="themes-heading">
      <h2 id="themes-heading">Tokens de tema (Craft Dark e Swiss Clean)</h2>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de tokens de tema">
        <table class="data-table">
          <caption class="sr-only">Tokens de tema dark e light e nomes Android</caption>
          <thead><tr><th scope="col">CSS Var</th><th scope="col">Dark</th><th scope="col">Light</th><th scope="col">Android</th></tr></thead>
          <tbody>${themeRows}</tbody>
        </table>
      </div>
    </section>

    <section class="stack" aria-labelledby="accents-heading">
      <h2 id="accents-heading">Accents</h2>
      <div class="bento-grid">
        ${accentCards}
      </div>
    </section>

    <section class="bento-grid" aria-label="Escalas e densidades">
      <article class="surface-card stack">
        <h2>Escala de espaçamento (4px)</h2>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de espaçamentos">
          <table class="data-table">
            <caption class="sr-only">Escala de espaçamento web e Android</caption>
            <thead><tr><th scope="col">Token</th><th scope="col">Web</th><th scope="col">Android</th><th scope="col">Amostra</th></tr></thead>
            <tbody>${spacingRows}</tbody>
          </table>
        </div>
      </article>

      <article class="surface-card stack">
        <h2>Tipografia, raios, motion e z-index</h2>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de tokens comuns">
          <table class="data-table">
            <caption class="sr-only">Tokens comuns não relacionados a espaçamento</caption>
            <thead><tr><th scope="col">Token</th><th scope="col">Valor</th></tr></thead>
            <tbody>${commonRows}</tbody>
          </table>
        </div>
      </article>
    </section>

    <section class="surface-card stack" aria-labelledby="densities-heading">
      <h2 id="densities-heading">Densidades</h2>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de densidades">
        <table class="data-table">
          <caption class="sr-only">Valores por densidade</caption>
          <thead><tr><th scope="col">Densidade</th><th scope="col">Padding</th><th scope="col">Gap</th><th scope="col">Controle</th><th scope="col">Touch</th><th scope="col">Corpo</th></tr></thead>
          <tbody>${densityRows}</tbody>
        </table>
      </div>
    </section>

    <section class="surface-card stack" aria-labelledby="contrast-heading">
      <div class="cluster">
        <h2 id="contrast-heading">Auditoria matemática de contraste</h2>
        <span class="badge badge--info">${contrastResults.length} pares verificados</span>
      </div>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de auditoria de contraste">
        <table class="data-table">
          <caption class="sr-only">Razões de contraste WCAG para superfícies opacas e translúcidas</caption>
          <thead><tr><th scope="col">Combinação</th><th scope="col">Razão</th><th scope="col">Mínimo</th><th scope="col">Status</th></tr></thead>
          <tbody>${contrastRows}</tbody>
        </table>
      </div>
    </section>

    <footer class="text-muted text-xs">Precision Design System v${esc(d.version)} · MIT · Página gerada no build a partir da fonte canônica.</footer>
  </main>
  <script>
    const btn = document.getElementById('toggle-theme');
    if (btn) {
      btn.addEventListener('click', () => {
        const isLight = document.documentElement.dataset.theme === 'light';
        document.documentElement.dataset.theme = isLight ? 'dark' : 'light';
        btn.setAttribute('aria-pressed', String(!isLight));
        btn.textContent = isLight ? 'Alternar para Swiss Clean' : 'Alternar para Craft Dark';
      });
    }
  </script>
</body>
</html>
`;
}
