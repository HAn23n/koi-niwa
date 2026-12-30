/** The player's own garden with the clock and chance held still, for pictures that come out the same every time. */
import type { Page } from '@playwright/test';
import type { Item } from '../../src/domain/garden/layout';
import type { Settings } from '../../src/domain/settings';
import { openLab } from './lab';

/**
 * Opens the plot in the lab with the clock and chance held still, and leaves its modules in `window.m`. `ponds` are
 * round ones to dig instead of the starter garden: x, z, radius. `items` stand in it.
 */
export async function openStill(page: Page, scene: Partial<Settings> = {}, ponds: number[][] = [], items: Item[] = []) {
  await page.clock.setFixedTime(new Date('2026-01-03T12:00:00Z'));
  await openLab(page);
  await page.evaluate(
    async ([patch, dig, standing]) => {
      window.requestAnimationFrame = () => 0;
      const canvas = document.querySelector('canvas')!;
      canvas.style.cssText = 'display:block;width:960px;height:540px';
      let z = 12345;
      Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
      const load = (path: string) => import(`/src/${path}.ts`);
      const m = Object.assign(
        {},
        ...(await Promise.all(
          [
            'app/pond',
            'app/state',
            'ui/overlay',
            'domain/camera',
            'domain/settings',
            'domain/update',
            'domain/world',
            'domain/garden/cells',
            'domain/garden/editor',
            'domain/garden/layout',
            'domain/garden/orbit',
            'domain/garden/plot',
            'engine/renderer',
            'engine/viewport',
            'domain/fish',
            'engine/viewport',
            'domain/fish',
            'engine/water',
          ].map(load),
        )),
      );
      Object.assign(window, { m });
      const cells = dig.length ? m.emptyCells() : m.starterCells();
      for (const [x, zz, radius] of dig) m.paint(cells, x, zz, radius, 1);
      m.openPlot({ water: m.encodeCells(cells), items: standing });
      Object.assign(m.settings, patch);
      m.startPond(canvas, m.createOverlay);
      await new Promise<void>((done) => {
        const off = m.app.subscribe(() => {
          if (m.app.get().status === 'ready') {
            off();
            done();
          }
        });
      });
      m.world.nextBolt = 60;
    },
    [scene, ponds, items] as const,
  );
}
