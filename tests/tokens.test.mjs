import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { design, generate, toAndroidColor } from '../scripts/generate.mjs';
import { audit, compositeOver, contrastRatio } from '../scripts/contrast.mjs';

for (const result of audit(design)) {
  test(result.name, () => assert.ok(result.ratio >= result.min, result.ratio.toFixed(2) + ' < ' + result.min));
}

test('design.json schema structure and token value formats are valid', () => {
  assert.deepEqual(Object.keys(design).sort(), ['accents', 'common', 'densities', 'themes', 'version']);
  assert.match(design.version, /^\d+\.\d+\.\d+$/);

  const hex = /^#[0-9a-f]{6}$/i;
  const rgba = /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/i;

  for (const [k, v] of Object.entries(design.common)) {
    if (k.startsWith('font-')) assert.ok(typeof v === 'string' && v.length > 0, k);
    else if (k.startsWith('text-')) assert.match(v, /^\d+(\.\d+)?rem$/, k);
    else if (k.startsWith('tracking-')) assert.match(v, /^-?\d+(\.\d+)?em$/, k);
    else if (k.startsWith('line-height-')) assert.match(v, /^\d+(\.\d+)?$/, k);
    else if (k.startsWith('weight-')) assert.match(v, /^[1-9]00$/, k);
    else if (k.startsWith('space-') || k.startsWith('radius-') || k === 'content-max') assert.match(v, /^\d+px$/, k);
    else if (k.startsWith('ease-')) assert.match(v, /^cubic-bezier\(/, k);
    else if (k.startsWith('duration-')) assert.match(v, /^\d+ms$/, k);
    else if (k.startsWith('z-')) assert.match(v, /^\d+$/, k);
    else assert.fail('Unexpected common token key: ' + k);
  }

  assert.deepEqual(Object.keys(design.themes).sort(), ['dark', 'light']);
  for (const [theme, tokens] of Object.entries(design.themes)) {
    for (const [k, v] of Object.entries(tokens)) {
      if (k === 'bg-glass' || k === 'border-subtle' || k === 'border-strong') assert.match(v, rgba, theme + '.' + k);
      else if (k.startsWith('shadow-')) assert.ok(v === 'none' || v.includes('rgba('), theme + '.' + k);
      else assert.match(v, hex, theme + '.' + k);
    }
  }

  assert.ok(design.accents.blue, 'Default blue accent must exist');
  for (const [name, variants] of Object.entries(design.accents)) {
    assert.deepEqual(Object.keys(variants).sort(), ['dark', 'light'], name);
    for (const theme of ['dark', 'light']) {
      for (const [k, v] of Object.entries(variants[theme])) {
        if (k === 'accent-subtle' || k === 'accent-border') assert.match(v, rgba, name + '.' + theme + '.' + k);
        else assert.match(v, hex, name + '.' + theme + '.' + k);
      }
    }
  }

  assert.deepEqual(Object.keys(design.densities).sort(), ['comfortable', 'compact', 'mobile']);
  for (const [name, values] of Object.entries(design.densities)) {
    assert.deepEqual(
      Object.keys(values).sort(),
      ['card-padding', 'control-height', 'font-body', 'grid-gap', 'touch-target'],
      name
    );
    for (const k of ['card-padding', 'grid-gap', 'control-height', 'touch-target']) {
      assert.match(values[k], /^\d+px$/, name + '.' + k);
    }
    assert.match(values['font-body'], /^\d+(\.\d+)?rem$/, name + '.font-body');
  }
});

test('compositeOver blends translucent rgba over opaque background', () => {
  assert.deepEqual(compositeOver('rgba(255, 255, 255, 0.5)', '#000000'), [127.5, 127.5, 127.5, 1]);
  assert.deepEqual(compositeOver('rgba(0, 0, 0, 0)', '#ffffff'), [255, 255, 255, 1]);
  assert.ok(contrastRatio('#fafafa', compositeOver('rgba(17, 17, 20, 0.82)', '#09090b')) > 15);
  assert.throws(() => compositeOver('rgba(0, 0, 0, 0.5)', 'rgba(255, 255, 255, 0.5)'));
});

test('Theme keys match', () =>
  assert.deepEqual(Object.keys(design.themes.dark).sort(), Object.keys(design.themes.light).sort()));

for (const [name, variants] of Object.entries(design.accents)) {
  test(name + ' accent has complete theme variants', () => {
    for (const theme of ['light', 'dark']) {
      assert.deepEqual(Object.keys(variants[theme]).sort(), Object.keys(design.accents.blue.dark).sort());
    }
  });
}

for (const [name, values] of Object.entries(design.densities)) {
  test(name + ' density uses 4px grid', () => {
    for (const k of ['card-padding', 'grid-gap', 'control-height', 'touch-target']) {
      assert.equal(parseInt(values[k], 10) % 4, 0, k);
    }
  });
}

test('Spacing scale uses 4px grid', () => {
  for (const [k, v] of Object.entries(design.common)) {
    if (k.startsWith('space-')) assert.equal(parseInt(v, 10) % 4, 0, k);
  }
});

test('toAndroidColor converts hex and rgba and skips shadows', () => {
  assert.equal(toAndroidColor('#2563EB'), '#2563eb');
  assert.equal(toAndroidColor('rgba(255, 255, 255, 0.08)'), '#14ffffff');
  assert.equal(toAndroidColor('rgba(17, 17, 20, 0.82)'), '#d1111114');
  assert.equal(toAndroidColor('rgba(9, 9, 11, 0.16)'), '#2909090b');
  assert.equal(toAndroidColor('none'), null);
  assert.equal(toAndroidColor('0 4px 12px rgba(0, 0, 0, 0.16)'), null);
  assert.throws(() => toAndroidColor('rgba(300, 0, 0, 0.5)'));
});

test('Generated CSS includes explicit dark theme and accent selectors', () => {
  const out = generate(design);
  assert.match(out['platforms/web/tokens.css'], /\[data-theme="dark"\]/);
  assert.match(out['platforms/web/tokens.css'], /\[data-theme="dark"\]\[data-accent="amber"\]/);
  assert.match(out['platforms/web/tokens-shadow.css'], /:host\(\[data-theme="dark"\]\)/);
  assert.match(out['platforms/web/tokens-shadow.css'], /:host\(\[data-theme="dark"\]\[data-accent="amber"\]\)/);
});

test('Generated Android resources export translucent #AARRGGBB colors and dynamic mobile dimens', () => {
  const out = generate(design);
  for (const file of ['platforms/android/res/values/colors.xml', 'platforms/android/res/values-night/colors.xml']) {
    for (const token of [
      'precision_border_subtle',
      'precision_border_strong',
      'precision_bg_glass',
      'precision_status_danger_hover_bg',
      'precision_blue_accent_subtle',
      'precision_blue_accent_border'
    ]) {
      assert.match(out[file], new RegExp('<color name="' + token + '">#[0-9a-f]{6,8}</color>'));
    }
  }
  const mutated = structuredClone(design);
  mutated.densities.mobile = {
    ...mutated.densities.mobile,
    'touch-target': '52px',
    'control-height': '56px',
    'card-padding': '20px',
    'grid-gap': '16px'
  };
  const dimens = generate(mutated)['platforms/android/res/values/dimens.xml'];
  assert.match(dimens, /<dimen name="precision_touch_target">52dp<\/dimen>/);
  assert.match(dimens, /<dimen name="precision_mobile_control_height">56dp<\/dimen>/);
  assert.match(dimens, /<dimen name="precision_mobile_card_padding">20dp<\/dimen>/);
  assert.match(dimens, /<dimen name="precision_mobile_grid_gap">16dp<\/dimen>/);
});

for (const [path, content] of Object.entries(generate(design))) {
  test(path + ' matches source', async () =>
    assert.equal(await readFile(new URL('../' + path, import.meta.url), 'utf8'), content));
}

test('Android starter template only references generated precision_* resources', async () => {
  const out = generate(design);
  const extractNames = (xml, tag) => new Set([...xml.matchAll(new RegExp('<' + tag + ' name="([^"]+)"', 'g'))].map((m) => m[1]));
  const lightColors = extractNames(out['platforms/android/res/values/colors.xml'], 'color');
  const darkColors = extractNames(out['platforms/android/res/values-night/colors.xml'], 'color');
  const dimens = extractNames(out['platforms/android/res/values/dimens.xml'], 'dimen');

  const templateFiles = [
    'templates/android-java/res/values/styles_precision.xml',
    'templates/android-java/res/drawable/bg_precision_card.xml',
    'templates/android-java/res/drawable/bg_precision_button_primary.xml',
    'templates/android-java/res/layout/activity_precision_sample.xml'
  ];

  for (const rel of templateFiles) {
    const xml = await readFile(new URL('../' + rel, import.meta.url), 'utf8');
    for (const [, name] of xml.matchAll(/@color\/(precision_[a-z0-9_]+)/g)) {
      assert.ok(lightColors.has(name), rel + ' references missing light color: ' + name);
      assert.ok(darkColors.has(name), rel + ' references missing dark color: ' + name);
    }
    for (const [, name] of xml.matchAll(/@dimen\/(precision_[a-z0-9_]+)/g)) {
      assert.ok(dimens.has(name), rel + ' references missing dimen: ' + name);
    }
  }
});

test('Version is synchronized across package, tokens, guides, playground, template, README, and CHANGELOG', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const v = pkg.version;
  assert.match(v, /^\d+\.\d+\.\d+$/);
  assert.equal(design.version, v);

  const checks = [
    ['CHANGELOG.md', new RegExp('^## ' + v.replaceAll('.', '\\.') + '$', 'm')],
    ['README.md', new RegExp('\\*\\*v' + v.replaceAll('.', '\\.') + '\\b')],
    ['docs/design-guide.md', new RegExp('^# Precision Minimalism — Design Guide v' + v.replaceAll('.', '\\.') + '$', 'm')],
    ['docs/design-guide.en.md', new RegExp('^# Precision Minimalism — Design Guide v' + v.replaceAll('.', '\\.') + '$', 'm')],
    ['playground/index.html', new RegExp('>v' + v.replaceAll('.', '\\.') + '<')],
    ['templates/web-app/index.html', new RegExp('>v' + v.replaceAll('.', '\\.') + '<')]
  ];

  for (const [file, pattern] of checks) {
    const content = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(content, pattern, file + ' is missing version ' + v);
  }
});

test('renderTokensPage renders all theme tokens and passing contrast audit rows', async () => {
  const { renderTokensPage } = await import('../scripts/tokens-page.mjs');
  const html = renderTokensPage(design);
  assert.match(html, new RegExp('v' + design.version.replaceAll('.', '\\.')));
  assert.match(html, /--bg-canvas/);
  assert.match(html, /--status-danger-hover-bg/);
  assert.match(html, /precision_border_subtle/);
  assert.doesNotMatch(html, />FAIL</);
});
