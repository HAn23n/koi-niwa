/** What the player can place: bushes in a row on dry land, the rest where it belongs, seen from one or two sides. */
import type { Page } from '@playwright/test';
import type { ItemId } from '../../src/domain/garden/catalog';
import type { Item } from '../../src/domain/garden/layout';
import { expect, test } from '../support/pond';
import { openStill } from '../support/still';

const GROUPS: Record<string, ItemId[]> = {
  bushes: ['bush', 'stoneLantern', 'bush', 'bush'],
};
/** The left end of the row, in cells, and the point the camera looks at, in metres. */
const ROW = { x: 25, z: 42 },
  LOOK = [0, 1.7];

/** Arrangements with their ponds and the point the camera looks at. Without ponds it is the starter garden. */
const SCENES: { name: string; degrees: number[]; look: number[]; ponds?: number[][]; items: Item[] }[] = [
  {
    name: 'decorations',
    degrees: [0, 135],
    look: [-0.3, -0.4],
    items: [
      { id: 'lowLantern', x: 22, z: 35, turn: 0 },
      { id: 'paperLantern', x: 25, z: 36, turn: 0 },
      { id: 'mushrooms', x: 26, z: 38, turn: 0 },
      { id: 'umbrella', x: 28, z: 34, turn: 0 },
      { id: 'bench', x: 30, z: 36, turn: 0 },
      { id: 'basin', x: 35, z: 35, turn: 0 },
      { id: 'postLantern', x: 38, z: 35, turn: 0 },
      { id: 'torii', x: 29, z: 28, turn: 0 },
      { id: 'flatRock', x: 34, z: 29, turn: 0 },
    ],
  },
  {
    name: 'bridge',
    degrees: [0],
    look: [0, -3],
    ponds: [[0, -3, 1.2]],
    items: [
      { id: 'bridgeLong', x: 26, z: 23, turn: 1 },
      { id: 'umbrella', x: 32, z: 23, turn: 0 },
      { id: 'paperLantern', x: 28, z: 25, turn: 0 },
    ],
  },
];

/** The canvas with the camera at the lowest height it has, as a JPEG. */
async function photograph(page: Page, degrees: number, [x, z]: number[]) {
  const picture = await page.evaluate(
    ([yaw, x, z]) => {
      const { m } = window as never as { m: Record<string, (...a: unknown[]) => void> & { orbit: object } };
      m.turnPlot(yaw, true);
      m.moveOrbit(x, z);
      Object.assign(m.orbit, { goalHeight: 3, height: 3 });
      for (let i = 0; i < 60; i++) {
        m.update(1 / 60);
        m.simStep();
      }
      m.render(true);
      return document.querySelector('canvas')!.toDataURL('image/jpeg', 0.9);
    },
    [(degrees * Math.PI) / 180, x, z],
  );
  return Buffer.from(picture.split(',')[1], 'base64');
}
const CLOSE_ENOUGH = { threshold: 0.15, maxDiffPixelRatio: 0.02 };

for (const [group, ids] of Object.entries(GROUPS))
  for (const degrees of [0, 135])
    test(`plot-items-${group}-${degrees}`, async ({ page }) => {
      const items = ids.map((id, i): Item => ({ id, x: ROW.x + i * 4, z: ROW.z, turn: (i % 4) as Item['turn'] }));
      await openStill(page, {}, [], items);
      expect(await photograph(page, degrees, LOOK)).toMatchSnapshot(`plot-items-${group}-${degrees}.jpg`, CLOSE_ENOUGH);
    });

for (const { name, degrees: sides, look, ponds, items } of SCENES)
  for (const degrees of sides)
    test(`plot-items-${name}-${degrees}`, async ({ page }) => {
      await openStill(page, {}, ponds, items);
      expect(await photograph(page, degrees, look)).toMatchSnapshot(`plot-items-${name}-${degrees}.jpg`, CLOSE_ENOUGH);
    });
