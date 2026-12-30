import type { Page } from '@playwright/test';
import { dock, expect, openPond, test } from '../support/pond';

const NAMES = ['ซูมเข้า', 'ซูมออก', 'หมุนซ้าย', 'หมุนขวา'];
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** The share of the picture that differs between two moments. */
async function change(page: Page, between: () => Promise<void>) {
  const shot = async () => (await page.locator('canvas').screenshot()).toString('base64');
  const before = await shot();
  await between();
  return page.evaluate(
    async (pictures) => {
      const [a, b] = await Promise.all(
        pictures.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const x = Object.assign(document.createElement('canvas'), { width: 96, height: 54 }).getContext('2d')!;
          x.drawImage(image, 0, 0, 96, 54);
          return x.getImageData(0, 0, 96, 54).data;
        }),
      );
      let n = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i + 1] - b[i + 1]) > 12) n++;
      return n / (a.length / 4);
    },
    [before, await shot()],
  );
}

test('the new plot has buttons that move the view', async ({ page }) => {
  await openPond(page, '/?place=mine');
  for (const name of NAMES) await expect(button(page, name)).toBeVisible();
  const wait = () => page.waitForTimeout(4000);
  const still = await change(page, wait);
  const turned = await change(page, async () => {
    await button(page, 'หมุนขวา').click();
    await wait();
  });
  // The water always moves a little; turning changes the land as well.
  expect(turned).toBeGreaterThan(Math.max(0.3, still * 2));
});

test('the classic garden has none of them', async ({ page }) => {
  await openPond(page);
  for (const name of NAMES) await expect(button(page, name)).toHaveCount(0);
});

test('switching gardens and back keeps both', async ({ page }) => {
  const name = page.getByLabel('ชื่อปลาตัวที่ 1');
  const open = async (garden: string) => {
    await dock(page, 'สวน').click();
    const loaded = page.waitForEvent('load');
    await button(page, garden).click();
    await loaded;
    await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
    expect(page.url()).not.toContain('place=');
    await dock(page, 'สวน').click();
    await expect(button(page, garden)).toHaveAttribute('aria-pressed', 'true');
    await dock(page, 'ปลา').click();
  };
  await openPond(page, '/?place=classic', 3000);
  await dock(page, 'ปลา').click();
  await name.fill('เก่า');
  await open('สวนของฉัน');
  await expect(name).toHaveValue('มะลิ');
  await name.fill('ใหม่');
  await open('สวนดั้งเดิม');
  await expect(name).toHaveValue('เก่า');
  await open('สวนของฉัน');
  await expect(name).toHaveValue('ใหม่');
});

for (const [width, height] of [
  [390, 844],
  [320, 640],
  [844, 390],
  [1280, 720],
]) {
  test(`the buttons have room at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openPond(page, '/?place=mine', 3000);
    const others = await Promise.all(['.dock', '.corner'].map((s) => page.locator(s).boundingBox()));
    for (const name of NAMES) {
      const b = (await button(page, name).boundingBox())!;
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height).toBe(true);
      for (const o of others)
        expect(b.x < o!.x + o!.width && b.x + b.width > o!.x && b.y < o!.y + o!.height && b.y + b.height > o!.y).toBe(
          false,
        );
    }
  });
}

test('turning with the right button never opens the menu, wherever it ends', async ({ page }) => {
  await openPond(page, '/?place=mine');
  await page.evaluate(() => {
    Object.assign(window, { menus: [] });
    // Runs after the listeners of the page, which are on the window too.
    window.addEventListener('contextmenu', (e) => {
      setTimeout(() => (window as never as { menus: boolean[] }).menus.push(e.defaultPrevented));
    });
  });
  const menus = () => page.evaluate(() => (window as never as { menus: boolean[] }).menus);
  const dock = (await page.locator('.dock').boundingBox())!;
  await page.mouse.move(640, 300);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(dock.x + 20, dock.y + 20, { steps: 5 });
  await page.mouse.up({ button: 'right' });
  await expect.poll(menus).toEqual([true]);
  // A plain right click on the interface keeps its menu.
  await page.mouse.click(dock.x + 20, dock.y + 20, { button: 'right' });
  await expect.poll(menus).toEqual([true, false]);
});

test('the plot has no switches for what is placed there, and no animals yet', async ({ page }) => {
  const toro = page.getByRole('switch', { name: 'โคมหิน', exact: true });
  await openPond(page, '/?place=mine', 3000);
  await expect(dock(page, 'ชีวิต')).toHaveCount(0);
  await dock(page, 'สวน').click();
  await expect(page.getByRole('switch', { name: 'โคมลอยน้ำ' })).toBeVisible();
  await expect(toro).toHaveCount(0);
  await openPond(page, '/?place=classic', 3000);
  await dock(page, 'สวน').click();
  await expect(toro).toBeVisible();
});
