/** Mouse and fingers on the player's own garden, sent to the real listener without drawing anything. */
import type { Page } from '@playwright/test';
import { openLab } from '../support/lab';
import { expect, test } from '../support/pond';

/** Pointer, mouse or finger number, x, y, and which button is held (2 = right). */
type Step = ['down' | 'move' | 'up' | 'cancel', id: number, x: number, y: number, button?: number];

/** What a gesture did to the view and to the pond. */
async function perform(page: Page, steps: Step[], wheel = 0) {
  await openLab(page);
  return page.evaluate(
    async ([gesture, deltaY]) => {
      const canvas = document.querySelector('canvas')!;
      canvas.setPointerCapture = () => {};
      const load = (path: string) => import(`/src/${path}.ts`);
      const m = Object.assign(
        {},
        ...(await Promise.all(
          ['app/input', 'domain/camera', 'domain/fish', 'domain/garden/orbit', 'domain/garden/plot'].map(load),
        )),
      );
      m.openPlot();
      Object.assign(m.viewport, { w: 960, h: 540 });
      m.updateRect();
      m.setView('pond', true);
      m.listenToCanvas(canvas, new AbortController().signal);
      const before = { ...m.orbit };
      for (const [type, id, clientX, clientY, button = 0] of gesture)
        canvas.dispatchEvent(
          new PointerEvent(`pointer${type}`, {
            pointerId: id,
            isPrimary: id === 1,
            pointerType: button ? 'mouse' : 'touch',
            clientX,
            clientY,
            button: type === 'move' ? -1 : button,
          }),
        );
      if (deltaY) canvas.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
      const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      canvas.dispatchEvent(menu);
      return { before, after: { ...m.orbit }, pellets: m.pond.pellets.length, menuStopped: menu.defaultPrevented };
    },
    [steps, wheel] as const,
  );
}

/** Two fingers around (480, 270): how far apart and at what angle, in degrees. */
const pair = (apart: number, angle: number): [number, number][] => {
  const a = (angle * Math.PI) / 180,
    x = (Math.cos(a) * apart) / 2,
    y = (Math.sin(a) * apart) / 2;
  return [
    [480 - x, 270 - y],
    [480 + x, 270 + y],
  ];
};
const twoFingers = (from: [number, number][], to: [number, number][]): Step[] => [
  ['down', 1, ...from[0]],
  ['down', 2, ...from[1]],
  ['move', 1, ...to[0]],
  ['move', 2, ...to[1]],
  ['up', 1, ...to[0]],
  ['up', 2, ...to[1]],
];

test('fingers that spread zoom in, and feed nobody', async ({ page }) => {
  const { after, pellets } = await perform(page, twoFingers(pair(100, 0), pair(200, 0)));
  expect(after.goalHeight).toBe(3);
  expect(after.goalYaw).toBeCloseTo(0);
  expect(pellets).toBe(0);
});

test('fingers that twist clockwise turn the garden with them', async ({ page }) => {
  const { after, pellets } = await perform(page, twoFingers(pair(200, 170), pair(200, 200)));
  expect(after.yaw).toBeCloseTo(Math.PI / 6, 2);
  expect(after.goalHeight).toBeCloseTo(5, 0);
  expect(pellets).toBe(0);
});

test('one finger drags the garden, and feeds nobody', async ({ page }) => {
  const { before, after, pellets } = await perform(page, [
    ['down', 1, 480, 270],
    ['move', 1, 540, 270],
    ['up', 1, 540, 270],
  ]);
  expect(after.x).toBeLessThan(before.x - 0.2);
  expect(after.z).toBeCloseTo(before.z, 5);
  expect(pellets).toBe(0);
});

test('a finger left on the screen after a pinch drags on without a jump', async ({ page }) => {
  const [a, b] = pair(200, 0);
  const { before, after, pellets } = await perform(page, [
    ['down', 1, ...a],
    ['down', 2, ...b],
    ['up', 1, ...a],
    ['move', 2, b[0], b[1]],
    ['up', 2, ...b],
  ]);
  expect([after.x, after.z]).toEqual([expect.closeTo(before.x, 5), expect.closeTo(before.z, 5)]);
  expect(pellets).toBe(0);
});

test('a tap in the middle feeds the fish there', async ({ page }) => {
  const { before, after, pellets } = await perform(page, [
    ['down', 1, 480, 270],
    ['up', 1, 482, 271],
  ]);
  expect(pellets).toBeGreaterThan(0);
  expect(after).toEqual(before);
});

test('the wheel zooms out', async ({ page }) => {
  const { after } = await perform(page, [], 100);
  expect(after.goalHeight).toBeGreaterThan(5);
});

test('the right button turns the garden, and opens no menu', async ({ page }) => {
  const { before, after, pellets, menuStopped } = await perform(page, [
    ['down', 1, 400, 270, 2],
    ['move', 1, 500, 270, 2],
    ['up', 1, 500, 270, 2],
  ]);
  expect(after.yaw).toBeCloseTo(-0.6);
  expect([after.x, after.z]).toEqual([before.x, before.z]);
  expect(pellets).toBe(0);
  expect(menuStopped).toBe(true);
});
