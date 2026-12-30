import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { target: ['es2022', 'chrome100', 'edge100', 'firefox100', 'safari15.4'], sourcemap: false },
  // Some tests play many minutes of pond time, which takes seconds on a busy machine.
  test: { include: ['tests/unit/**/*.test.ts'], testTimeout: 30_000 },
});
