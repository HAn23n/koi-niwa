// The project's tests on this machine's graphics card: much faster than the software renderer.
import base from '../../../../playwright.config';
const root = process.cwd().replaceAll('\\', '/');
export default {
  ...base,
  webServer: undefined,
  snapshotPathTemplate: process.env.SNAP ?? `${root}/tests/visual/baseline/{arg}{ext}`,
  use: process.env.SOFT
    ? base.use
    : {
        ...base.use,
        launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], channel: 'chromium' },
      },
  projects: base.projects!.map((p) => ({
    ...p,
    testDir: `${root}/${p.testDir}`,
    use: { ...p.use, baseURL: process.env.LAB },
  })),
};
