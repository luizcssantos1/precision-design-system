export function parseColor(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    const [r, g, b] = value.slice(1).match(/../g).map((n) => parseInt(n, 16));
    return [r, g, b, 1];
  }
  const match = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(0|1|0?\.\d+)\s*\)$/i.exec(value);
  if (match) {
    const [r, g, b] = match.slice(1, 4).map(Number);
    const a = Number(match[4]);
    if (r <= 255 && g <= 255 && b <= 255 && a >= 0 && a <= 1) return [r, g, b, a];
  }
  throw new Error('Invalid color ' + value);
}

export function compositeOver(fgValue, bgValue) {
  const [fr, fg, fb, a] = Array.isArray(fgValue) ? fgValue : parseColor(fgValue);
  const [br, bg, bb, ba] = Array.isArray(bgValue) ? bgValue : parseColor(bgValue);
  if (ba !== 1) throw new Error('Background color must be opaque');
  return [
    fr * a + br * (1 - a),
    fg * a + bg * (1 - a),
    fb * a + bb * (1 - a),
    1
  ];
}

function linearize(channel) {
  const n = channel / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

function luminance(color) {
  const [r, g, b, a] = Array.isArray(color) ? color : parseColor(color);
  if (a !== 1) throw new Error('Cannot compute luminance directly on translucent color');
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function audit(d) {
  const results = [];
  const add = (name, a, b, min) => results.push({ name, ratio: contrastRatio(a, b), min });
  const textAndStatusRoles = [
    'text-primary',
    'text-secondary',
    'text-muted',
    'status-success',
    'status-warning',
    'status-danger',
    'status-info'
  ];

  for (const [theme, t] of Object.entries(d.themes)) {
    for (const bg of ['bg-canvas', 'bg-surface', 'bg-elevated', 'bg-hover']) {
      for (const role of textAndStatusRoles) add(theme + ' ' + role + ' on ' + bg, t[role], t[bg], 4.5);
      add(theme + ' border-control on ' + bg, t['border-control'], t[bg], 3);

      const glassOnBg = compositeOver(t['bg-glass'], t[bg]);
      for (const role of textAndStatusRoles) {
        add(theme + ' ' + role + ' on bg-glass over ' + bg, t[role], glassOnBg, 4.5);
      }

      for (const [name, a] of Object.entries(d.accents)) {
        const v = a[theme];
        add(theme + ' ' + name + ' link on ' + bg, v['accent-text'], t[bg], 4.5);
        add(theme + ' ' + name + ' focus on ' + bg, v['border-focus'], t[bg], 3);
        add(theme + ' ' + name + ' accent-primary on ' + bg, v['accent-primary'], t[bg], 3);

        const subtleOnBg = compositeOver(v['accent-subtle'], t[bg]);
        add(theme + ' ' + name + ' text-primary on accent-subtle over ' + bg, t['text-primary'], subtleOnBg, 4.5);
        add(theme + ' ' + name + ' accent-text on accent-subtle over ' + bg, v['accent-text'], subtleOnBg, 4.5);
      }
    }

    for (const status of ['success', 'warning', 'danger', 'info']) {
      add(theme + ' ' + status + ' badge', t['status-' + status], t['status-' + status + '-bg'], 4.5);
    }
    add(theme + ' danger button hover', t['status-danger'], t['status-danger-hover-bg'], 4.5);

    for (const [name, a] of Object.entries(d.accents)) {
      for (const k of ['accent-primary', 'accent-hover']) {
        add(theme + ' ' + name + ' ' + k, a[theme]['text-on-accent'], a[theme][k], 4.5);
      }
    }
  }
  return results;
}
