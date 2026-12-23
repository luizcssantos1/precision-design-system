import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { design, generate, toAndroidColor } from '../scripts/generate.mjs';
import { audit } from '../scripts/contrast.mjs';

for (const result of audit(design)) {
  test(result.name, () => assert.ok(result.ratio >= result.min, result.ratio.toFixed(2) + ' < ' + result.min));
}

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
