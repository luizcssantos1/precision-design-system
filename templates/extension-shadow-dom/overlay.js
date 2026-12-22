/**
 * Mounts a Precision Design System overlay inside an isolated ShadowRoot.
 * Never injects global stylesheets into the host page.
 *
 * In a Manifest V3 content script, pass chrome.runtime.getURL(...) paths
 * via `stylesheets` (declared under web_accessible_resources).
 */
export function mountPrecisionOverlay({
  hostId = 'precision-extension-host',
  theme = 'dark',
  accent = 'emerald',
  density = 'compact',
  stylesheets = [
    '../../platforms/web/tokens-shadow.css',
    '../../platforms/web/base.css',
    '../../platforms/web/components.css'
  ],
  title = 'Precision Overlay',
  onClose
} = {}) {
  const existing = document.getElementById(hostId);
  if (existing) existing.remove();

  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const host = document.createElement('div');
  host.id = hostId;
  host.dataset.theme = theme;
  host.dataset.accent = accent;
  host.dataset.density = density;
  host.style.cssText = 'all: initial; position: fixed; inset-block-end: 16px; inset-inline-end: 16px; z-index: 2147483647;';

  const shadow = host.attachShadow({ mode: 'open' });

  for (const href of stylesheets) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    shadow.append(link);
  }

  const localStyle = document.createElement('style');
  localStyle.textContent = `
    .overlay-panel {
      width: min(360px, calc(100vw - 32px));
      border-radius: var(--radius-lg);
      padding: var(--card-padding);
    }
    .overlay-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }
  `;
  shadow.append(localStyle);

  const root = document.createElement('section');
  root.className = 'precision-ui glass-overlay overlay-panel stack';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-labelledby', 'precision-overlay-title');

  root.innerHTML = `
    <div class="overlay-header">
      <h2 id="precision-overlay-title"></h2>
      <button type="button" class="button button--ghost" id="precision-close" aria-label="Fechar painel">Fechar</button>
    </div>
    <p class="text-secondary">Estilos isolados via Shadow DOM. Nenhum CSS global foi injetado na página.</p>
    <div class="cluster">
      <button type="button" class="button button--primary" id="precision-action">Executar ação</button>
      <span class="badge badge--success">Isolado</span>
    </div>
    <p class="text-xs text-muted" id="precision-status" role="status" aria-live="polite">Pronto.</p>
  `;

  root.querySelector('#precision-overlay-title').textContent = title;

  const status = root.querySelector('#precision-status');
  const closeBtn = root.querySelector('#precision-close');
  const actionBtn = root.querySelector('#precision-action');

  function unmount() {
    document.removeEventListener('keydown', onKeyDown);
    host.remove();
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    if (typeof onClose === 'function') onClose();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') unmount();
  }

  closeBtn.addEventListener('click', unmount);
  actionBtn.addEventListener('click', () => {
    status.textContent = 'Ação executada dentro do ShadowRoot.';
  });
  document.addEventListener('keydown', onKeyDown);

  shadow.append(root);
  document.body.append(host);

  return { host, shadow, unmount };
}
