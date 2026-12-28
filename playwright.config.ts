import { defineConfig } from '@playwright/test';

/** SwiftShader draws in software, so the tests need no graphics card and give the same picture everywhere. */
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
/** The built site, exactly as it is deployed. */
const BUILT = 'http://localhost:4173';
/** The dev server, for tests that reach into single modules. */
const DEV = 'http://localhost:5173';

const CI = !!process.env.CI;

export default defineConfig({
  // Shared CI machines draw several times slower than a laptop.
  timeout: CI ? 360_000 : 120_000,
  expect: { timeout: CI ? 60_000 : 20_000 },
  // One at a time, because each test needs the whole processor. Shards may still split a file.
  workers: 1,
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['list']] : 'list',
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
      reuseExistingServer: !CI,
      // A made-up registration: the tests answer in Spotify's place.
      env: { VITE_SPOTIFY_CLIENT_ID: 'test-client' },
    },
    { command: 'npx vite --port 5173 --strictPort', url: DEV, reuseExistingServer: !CI },
  ],
});
