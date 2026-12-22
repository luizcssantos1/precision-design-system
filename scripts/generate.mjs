import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const design = JSON.parse(await readFile(new URL('../tokens/design.json', import.meta.url), 'utf8'));
export function toAndroidColor(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  const match = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(0|1|0?\.\d+)\s*\)$/i.exec(value);
  if (!match) return null;
  const [r, g, b] = match.slice(1, 4).map(Number);
  const a = Number(match[4]);
  if (r > 255 || g > 255 || b > 255 || a < 0 || a > 1) {
    throw new Error('Invalid rgba color: ' + value);
  }
  const hex = (n) => n.toString(16).padStart(2, '0');
  return '#' + hex(Math.round(a * 255)) + hex(r) + hex(g) + hex(b);
}

function pxToDp(value, name) {
  if (!/^\d+px$/.test(value)) throw new Error('Expected px value for ' + name + ': ' + value);
  return value.replace('px', 'dp');
}

export function generate(d) {
  const cssBlock = (selector, values) =>
    selector + ' {\n' + Object.entries(values).map(([k, v]) => '  --' + k + ': ' + v + ';').join('\n') + '\n}\n';
  const cssHeader = '/* Generated from tokens/design.json. Do not edit. */\n';

  let css = cssHeader + cssBlock(':root, :host, .precision-ui', {
    ...d.common,
    ...d.themes.dark,
    ...d.accents.blue.dark,
    ...d.densities.comfortable
  });
  css += cssBlock('[data-theme="dark"]', { ...d.themes.dark, ...d.accents.blue.dark });
  css += cssBlock('[data-theme="light"]', { ...d.themes.light, ...d.accents.blue.light });
  for (const [name, a] of Object.entries(d.accents)) {
    css += cssBlock('[data-accent="' + name + '"]', a.dark);
    css += cssBlock('[data-theme="dark"][data-accent="' + name + '"]', a.dark);
    css += cssBlock('[data-theme="light"][data-accent="' + name + '"]', a.light);
  }
  for (const [name, v] of Object.entries(d.densities)) {
    css += cssBlock('[data-density="' + name + '"]', v);
  }

  // Shadow DOM host attribute selectors are needed because document selectors do not match host inside a shadow tree.
  let shadow = cssHeader + cssBlock(':host', {
    ...d.common,
    ...d.themes.dark,
    ...d.accents.blue.dark,
    ...d.densities.comfortable
  });
  shadow += cssBlock(':host([data-theme="dark"])', { ...d.themes.dark, ...d.accents.blue.dark });
  shadow += cssBlock(':host([data-theme="light"])', { ...d.themes.light, ...d.accents.blue.light });
  for (const [name, a] of Object.entries(d.accents)) {
    shadow += cssBlock(':host([data-accent="' + name + '"])', a.dark);
    shadow += cssBlock(':host([data-theme="dark"][data-accent="' + name + '"])', a.dark);
    shadow += cssBlock(':host([data-theme="light"][data-accent="' + name + '"])', a.light);
  }
  for (const [name, v] of Object.entries(d.densities)) {
    shadow += cssBlock(':host([data-density="' + name + '"])', v);
  }

  const xml = (lines) =>
    '<?xml version="1.0" encoding="utf-8"?>\n<!-- Generated from tokens/design.json. Do not edit. -->\n<resources>\n' +
    lines.join('\n') +
    '\n</resources>\n';

  const colors = (theme) =>
    xml(
      Object.entries({
        ...d.themes[theme],
        ...Object.fromEntries(
          Object.entries(d.accents).flatMap(([name, a]) =>
            Object.entries(a[theme]).map(([k, v]) => [name + '-' + k, v])
          )
        )
      })
        .map(([k, v]) => [k, toAndroidColor(v)])
        .filter(([, v]) => v !== null)
        .map(([k, v]) => '    <color name="precision_' + k.replaceAll('-', '_') + '">' + v + '</color>')
    );

  const mobile = d.densities.mobile;
  const dims = xml([
    ...Object.entries(d.common)
      .filter(([k, v]) => /^(space|radius)-/.test(k) && /^\d+px$/.test(v) && k !== 'radius-full')
      .map(([k, v]) => '    <dimen name="precision_' + k.replaceAll('-', '_') + '">' + v.replace('px', 'dp') + '</dimen>'),
    ...Object.entries(d.common)
      .filter(([k, v]) => /^text-/.test(k) && /rem$/.test(v))
      .map(([k, v]) => '    <dimen name="precision_' + k.replaceAll('-', '_') + '">' + parseFloat(v) * 16 + 'sp</dimen>'),
    '    <dimen name="precision_touch_target">' + pxToDp(mobile['touch-target'], 'densities.mobile.touch-target') + '</dimen>',
    '    <dimen name="precision_mobile_control_height">' + pxToDp(mobile['control-height'], 'densities.mobile.control-height') + '</dimen>',
    '    <dimen name="precision_mobile_card_padding">' + pxToDp(mobile['card-padding'], 'densities.mobile.card-padding') + '</dimen>',
    '    <dimen name="precision_mobile_grid_gap">' + pxToDp(mobile['grid-gap'], 'densities.mobile.grid-gap') + '</dimen>'
  ]);

  return {
    'platforms/web/tokens.css': css,
    'platforms/web/tokens-shadow.css': shadow,
    'platforms/android/res/values/colors.xml': colors('light'),
    'platforms/android/res/values-night/colors.xml': colors('dark'),
    'platforms/android/res/values/dimens.xml': dims
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  for (const [path, content] of Object.entries(generate(design))) {
    const target = new URL('../' + path, import.meta.url);
    if (check) {
      const actual = await readFile(target, 'utf8');
      if (actual !== content) throw new Error('Stale generated file: ' + path);
    } else {
      await mkdir(dirname(fileURLToPath(target)), { recursive: true });
      await writeFile(target, content);
    }
  }
  console.log(check ? 'Generated files verified.' : 'Generated CSS and Android resources.');
}
