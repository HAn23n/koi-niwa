import { test as base, expect, type Page } from '@playwright/test';

/** Fails a test when the page logged an error, even if everything looked right. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => {
        // Chromium's own notes about software rendering are not ours.
        if (m.type() === 'error' || (m.type() === 'warning' && /WebGL: INVALID/.test(m.text())))
          problems.push(m.text());
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/**
 * Software rendering takes most of a second per frame. Spacing the frames out leaves the browser free to answer
 * clicks, and changes nothing about what is tested.
 */
const spaceFrames = (gap: number) => {
  window.requestAnimationFrame = (fn) => window.setTimeout(() => fn(performance.now()), gap);
  window.cancelAnimationFrame = (id) => window.clearTimeout(id);
};

export async function openPond(page: Page, path = '/', gap = process.env.CI ? 1200 : 400) {
  await page.addInitScript(spaceFrames, gap);
  await page.goto(path);
  await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
}

export const dock = (page: Page, name: string) => page.locator('.dock').getByRole('button', { name, exact: true });

/** The save record in localStorage, after waiting for the delayed write. */
export async function readSave(page: Page) {
  await page.waitForTimeout(600);
  return page.evaluate(() => JSON.parse(localStorage.getItem('koi-niwa') ?? 'null'));
}
