/** What the player can place, a group at a time on dry land, seen from two sides. */
import type { ItemId } from '../../src/domain/garden/catalog';
import type { Item } from '../../src/domain/garden/layout';
import { expect, test } from '../support/pond';
import { openStill } from '../support/still';

/** Names alone stand in a row, each turned once more than the last; the others where they say. */
const GROUPS: Record<string, (ItemId | Item)[]> = {
  bushes: [
    { id: 'bushBig', x: 23, z: 40, turn: 0 },
    { id: 'hedge', x: 28, z: 41, turn: 0 },
    { id: 'azalea', x: 33, z: 40, turn: 0 },
    { id: 'fern', x: 37, z: 40, turn: 0 },
    { id: 'bush', x: 24, z: 45, turn: 0 },
    { id: 'grass', x: 27, z: 45, turn: 0 },
    { id: 'flowersPink', x: 30, z: 45, turn: 0 },
    { id: 'reeds', x: 33, z: 45, turn: 0 },
    { id: 'flowersWhite', x: 36, z: 45, turn: 0 },
  ],
  stones: [
    { id: 'fence', x: 25, z: 41, turn: 0 },
    { id: 'fence', x: 29, z: 41, turn: 2 },
    { id: 'rockBig', x: 34, z: 41, turn: 0 },
    { id: 'rockBig', x: 24, z: 44, turn: 1 },
    { id: 'rockSmall', x: 28, z: 45, turn: 0 },
    { id: 'steppingStone', x: 31, z: 45, turn: 0 },
    { id: 'steppingStone', x: 34, z: 45, turn: 1 },
  ],
};
/** The left end of the row, in cells, and the point the camera looks at, in metres. */
const ROW = { x: 25, z: 42 },
  LOOK = [0, 1.7];

for (const [group, ids] of Object.entries(GROUPS))
  for (const degrees of [0, 135])
    test(`plot-items-${group}-${degrees}`, async ({ page }) => {
      const items = ids.map((id, i): Item =>
        typeof id === 'string' ? { id, x: ROW.x + i * 4, z: ROW.z, turn: (i % 4) as Item['turn'] } : id,
      );
      await openStill(page, {}, [], items);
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
        [(degrees * Math.PI) / 180, ...LOOK],
      );
      expect(Buffer.from(picture.split(',')[1], 'base64')).toMatchSnapshot(`plot-items-${group}-${degrees}.jpg`, {
        threshold: 0.15,
        maxDiffPixelRatio: 0.02,
      });
    });
