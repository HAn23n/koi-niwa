/** What the player can place, a group at a time in a row on dry land, seen from two sides. */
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

for (const [group, ids] of Object.entries(GROUPS))
  for (const degrees of [0, 135])
    test(`plot-items-${group}-${degrees}`, async ({ page }) => {
      const items = ids.map((id, i): Item => ({ id, x: ROW.x + i * 4, z: ROW.z, turn: (i % 4) as Item['turn'] }));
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
