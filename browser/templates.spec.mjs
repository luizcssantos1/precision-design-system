import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const tokens = JSON.parse(await readFile(new URL('../tokens/design.json', import.meta.url), 'utf8'));

test('web-app template: theme toggle, form validation, layout and accessibility', async ({ page }) => {
  await page.goto('/templates/web-app/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const overflowDark = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflowDark).toBe(false);

  const axeDark = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axeDark.violations.map((v) => ({ id: v.id, impact: v.impact }))).toEqual([]);

  await page.locator('#toggle-theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#toggle-theme')).toHaveAttribute('aria-pressed', 'true');

  const axeLight = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axeLight.violations.map((v) => ({ id: v.id, impact: v.impact }))).toEqual([]);

  await page.getByRole('button', { name: 'Salvar alerta' }).click();
  await expect(page.locator('#service-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#service-error')).toBeVisible();

  await page.locator('#service-name').fill('api-pagamentos');
  await page.getByRole('button', { name: 'Salvar alerta' }).click();
  await expect(page.locator('#service-error')).toBeHidden();
  await expect(page.locator('#form-status')).toContainText('api-pagamentos');
});

test('extension-shadow-dom template: style isolation, keyboard Escape and accessibility', async ({ page }) => {
  await page.goto('/templates/extension-shadow-dom/demo.html');

  const host = page.locator('#precision-extension-host');
  await expect(host).toBeVisible();
  await expect(host).toHaveAttribute('data-theme', 'dark');
  await expect(host).toHaveAttribute('data-accent', 'emerald');
  await expect(host).toHaveAttribute('data-density', 'compact');

  // Wait for stylesheets inside the ShadowRoot to finish loading and apply tokens.
  await expect.poll(async () => {
    return await page.evaluate(() => {
      const h = document.getElementById('precision-extension-host');
      const btn = h?.shadowRoot?.getElementById('precision-action');
      if (!btn) return null;
      const hostStyle = getComputedStyle(h);
      const btnStyle = getComputedStyle(btn);
      const pageBtnStyle = getComputedStyle(document.getElementById('host-button'));
      return {
        accentToken: hostStyle.getPropertyValue('--accent-primary').trim(),
        shadowBtnBg: btnStyle.backgroundColor,
        shadowBtnRadius: btnStyle.borderTopLeftRadius,
        hostBtnBg: pageBtnStyle.backgroundColor,
        hostBtnRadius: pageBtnStyle.borderTopLeftRadius
      };
    });
  }).toEqual({
    accentToken: tokens.accents.emerald.dark['accent-primary'],
    shadowBtnBg: 'rgb(16, 185, 129)',
    shadowBtnRadius: tokens.common['radius-md'],
    hostBtnBg: 'rgb(220, 38, 38)',
    hostBtnRadius: '0px'
  });

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => ({ id: v.id, impact: v.impact }))).toEqual([]);

  await page.locator('#precision-extension-host').locator('#precision-action').click();
  await expect(page.locator('#precision-extension-host').locator('#precision-status')).toContainText('ShadowRoot');

  await page.keyboard.press('Escape');
  await expect(host).toHaveCount(0);

  await page.locator('#host-button').click();
  await expect(host).toBeVisible();
});

test('@visual template web-app', async ({ page }) => {
  await page.goto('/templates/web-app/');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page).toHaveScreenshot('template-web-app.png', { fullPage: true });
});

test('@visual template extension-shadow-dom', async ({ page }) => {
  await page.goto('/templates/extension-shadow-dom/demo.html');
  await expect(page.locator('#precision-extension-host')).toBeVisible();
  await expect.poll(async () => {
    return await page.evaluate(() => {
      const btn = document.getElementById('precision-extension-host')?.shadowRoot?.getElementById('precision-action');
      return btn ? getComputedStyle(btn).backgroundColor : null;
    });
  }).toBe('rgb(16, 185, 129)');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page).toHaveScreenshot('template-shadow-dom.png', { fullPage: true });
});
