/** The graphics context can disappear at any time. These tests take it away on purpose. */
import type { Page } from '@playwright/test';
import { dock, expect, openPond, readSave, test } from '../support/pond';

test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
      const gl = original.apply(this, a);
      if (a[0] === 'webgl2' && gl)
        (window as never as { lose: unknown }).lose ??= (gl as WebGL2RenderingContext).getExtension(
          'WEBGL_lose_context',
        );
      return gl;
    } as never;
  }),
);
const lose = (page: Page) => page.evaluate(() => (window as never as { lose: WEBGL_lose_context }).lose.loseContext());
const giveBack = (page: Page) =>
  page.evaluate(() => (window as never as { lose: WEBGL_lose_context }).lose.restoreContext());
const picture = (page: Page) => page.locator('canvas').screenshot();

test('rebuilds itself and keeps running', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await lose(page);
  await expect(page.getByText('The graphics card paused')).toBeVisible();
  await giveBack(page);
  await expect(page.locator('.status')).toHaveCount(0);
  // It draws again: two moments differ.
  const first = await picture(page);
  await page.waitForTimeout(1500);
  expect((await picture(page)).equals(first)).toBe(false);
  await dock(page, 'Garden').click();
  await page.getByRole('button', { name: 'Red leaves' }).click();
  await page.waitForTimeout(800);
});

test('the new plot comes back after a lost context', async ({ page }) => {
  await openPond(page, '/?place=mine');
  await lose(page);
  await expect(page.locator('.status.recovering')).toBeVisible();
  await giveBack(page);
  await expect(page.locator('.status')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'หมุนขวา' })).toBeVisible();
  const first = await picture(page);
  await page.waitForTimeout(1500);
  expect((await picture(page)).equals(first)).toBe(false);
  // A black picture would be a few kilobytes.
  expect(first.length).toBeGreaterThan(200_000);
});

test('lowers the quality when it happens again, then offers a reload', async ({ page }) => {
  await openPond(page, '/?lang=en');
  for (let i = 0; i < 3; i++) {
    await lose(page);
    await expect(page.locator('.status.recovering')).toBeVisible();
    await giveBack(page);
    await expect(page.locator('.status')).toHaveCount(0);
  }
  expect(await page.evaluate(() => localStorage.getItem('koi-niwa-perf-2'))).toBe('2');
  await lose(page);
  await expect(page.getByRole('heading', { name: 'The picture stopped' })).toBeVisible();
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
});

test('offers a reload when the context never comes back', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await lose(page);
  await expect(page.getByRole('heading', { name: 'The picture stopped' })).toBeVisible();
});

test('a plot that cannot start leads back to the classic garden', async ({ page, problems }) => {
  await page.addInitScript(() => {
    if (!location.search.includes('place=mine')) return;
    HTMLCanvasElement.prototype.getContext = () => {
      throw new Error('too much for this card');
    };
  });
  await openPond(page, '/?lang=en');
  const zoom = page.getByRole('button', { name: 'Zoom in' }),
    failed = page.getByRole('heading', { name: 'The pond could not open' });
  for (const way of ['Reload', 'Classic garden']) {
    await dock(page, 'Garden').click();
    await page.getByRole('button', { name: 'My garden' }).click();
    await expect(failed).toBeVisible();
    // Should the browser itself give up now, the next visit is fine.
    expect((await readSave(page)).settings.place).toBe('classic');
    await page.getByRole('button', { name: way, exact: true }).click();
    await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
    await expect(zoom).toHaveCount(0);
  }
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('too much for this card')));
});

test('a plot that stopped leads back to the classic garden, even when nothing can be saved', async ({ page }) => {
  await openPond(page, '/?lang=en&place=mine');
  expect(new URL(page.url()).search).toBe('?lang=en');
  expect((await readSave(page)).settings.place).toBe('mine');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('full');
    };
  });
  await lose(page);
  await expect(page.getByRole('heading', { name: 'The picture stopped' })).toBeVisible();
  await page.getByRole('button', { name: 'Classic garden' }).click();
  await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
  await expect(page.getByRole('button', { name: 'Zoom in' })).toHaveCount(0);
  // It has started, so it is the one that opens from now on.
  expect((await readSave(page)).settings.place).toBe('classic');
});

test('explains itself on a browser without WebGL2', async ({ page, problems }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
      return a[0] === 'webgl2' ? null : original.apply(this, a);
    } as never;
  });
  await page.goto('/?lang=en');
  await expect(page.getByRole('heading', { name: 'This browser cannot show the pond' })).toBeVisible();
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('WebGL2 is not available')));
});
