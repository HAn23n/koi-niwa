import { defineConfig } from '@playwright/test';

/** SwiftShader draws in software, so the tests need no graphics card and give the same picture everywhere. */
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
/** The built site, exactly as it is deployed. */
const BUILT = 'http://localhost:4173';
/** The dev server, for tests that reach into single modules. */
const DEV = 'http://localhost:5173';

export default defineConfig({
  timeout: 120_000,
  expect: { timeout: 20_000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    viewport: { width: 960, height: 540 },
    trace: 'retain-on-failure',
    launchOptions: { args, executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  snapshotPathTemplate: '{testDir}/baseline/{arg}{ext}',
  projects: [
    { name: 'e2e', testDir: 'tests/e2e', use: { baseURL: BUILT } },
    { name: 'visual', testDir: 'tests/visual', use: { baseURL: DEV } },
    { name: 'leaks', testDir: 'tests/leaks', use: { baseURL: DEV } },
  ],
  webServer: [
    {
      command: 'npm run build && npx vite preview --port 4173 --strictPort',
      url: BUILT,
      reuseExistingServer: !process.env.CI,
    },
    { command: 'npx vite --port 5173 --strictPort', url: DEV, reuseExistingServer: !process.env.CI },
  ],
});
