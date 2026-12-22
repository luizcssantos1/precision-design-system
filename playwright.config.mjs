import { defineConfig, devices } from '@playwright/test';

const root = process.env.PLAYGROUND_ROOT === 'visual-base' ? 'visual-base' : 'dist';
const external = process.env.PLAYGROUND_URL;
const baseURL = external || 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './browser',
  testMatch: '**/*.spec.mjs',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.001 } },
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure', reducedMotion: 'reduce', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 800 }, deviceScaleFactor: 1 } }
  ],
  webServer: external ? undefined : {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory '+root,
    url: baseURL+'/playground/',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
