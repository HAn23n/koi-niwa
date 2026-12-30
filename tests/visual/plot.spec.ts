/** The player's own garden from every side, drawn like the scenes in visual.spec.ts: fixed moments, fixed chance. */
import type { Page } from '@playwright/test';
import type { Settings } from '../../src/domain/settings';
import { openLab } from '../support/lab';
import { expect, test } from '../support/pond';

const SCENES: Record<string, { degrees?: number; height?: number; scene?: Partial<Settings> }> = {
  'yaw-0': {},
  'yaw-45': { degrees: 45 },
  'yaw-90': { degrees: 90 },
  'yaw-160': { degrees: 160 },
  'yaw-270': { degrees: 270 },
  far: { height: 8 },
  rain: { degrees: 45, scene: { weather: 'rain' } },
  winter: { degrees: 45, scene: { theme: 'winter' } },
};

/**
 * Opens the plot in the lab with the clock and chance held still, and leaves its modules in `window.m`. `ponds` are
 * round ones to dig instead of the starter garden: x, z, radius.
 */
async function openStill(page: Page, scene: Partial<Settings> = {}, ponds: number[][] = []) {
  await page.clock.setFixedTime(new Date('2026-01-03T12:00:00Z'));
  await openLab(page);
  await page.evaluate(
    async ([patch, dig]) => {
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
      m.openPlot({ water: m.encodeCells(cells), items: [] });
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
    [scene, ponds] as const,
  );
}

for (const [name, { degrees = 0, height = 5, scene }] of Object.entries(SCENES)) {
  test(`plot-${name}`, async ({ page }) => {
    await openStill(page, scene);
    const picture = await page.evaluate(
      ([yaw, goalHeight]) => {
        const { m } = window as never as { m: Record<string, (...a: unknown[]) => void> & { orbit: object } };
        m.turnPlot(yaw, true);
        Object.assign(m.orbit, { goalHeight });
        for (let i = 0; i < 300; i++) {
          m.update(1 / 60);
          m.simStep();
        }
        m.render(true);
        return document.querySelector('canvas')!.toDataURL('image/jpeg', 0.9);
      },
      [(degrees * Math.PI) / 180, height],
    );
    expect(Buffer.from(picture.split(',')[1], 'base64')).toMatchSnapshot(`plot-${name}.jpg`, {
      threshold: 0.15,
      maxDiffPixelRatio: 0.02,
    });
  });
}

test('waves cross their pond but not the land', async ({ page }) => {
  // Two ponds with a strip of land half a metre wide between them.
  await openStill(page, {}, [
    [-1.25, -3, 1],
    [1.25, -3, 1],
  ]);
  const seen = await page.evaluate(() => {
    const { m } = window as never as {
      m: {
        drops: unknown[];
        ripple(x: number, z: number, r: number, a: number): void;
        simStep(): void;
        water: { cur: number; fbo: WebGLFramebuffer[] };
      };
    };
    const { water } = m,
      gl = document.querySelector('canvas')!.getContext('webgl2')!;
    // The highest wave within a few cells of a point.
    const height = (x: number, z: number) => {
      const data = new Float32Array(9 * 9 * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, water.fbo[water.cur]);
      gl.readPixels(Math.round((x + 8) * 80) - 4, Math.round((z + 9) * 80) - 4, 9, 9, gl.RGBA, gl.FLOAT, data);
      return Math.max(...data.filter((_, i) => i % 4 === 0).map(Math.abs));
    };
    m.drops.length = 0;
    const top = { across: 0, land: 0, other: 0 };
    for (let i = 0; i < 400; i++) {
      if (i % 40 === 0) m.ripple(-0.6, -3, 0.12, -0.1);
      m.simStep();
      if (i % 10) continue;
      top.across = Math.max(top.across, height(-1.25, -3));
      top.land = Math.max(top.land, height(0, -3));
      top.other = Math.max(top.other, height(0.6, -3));
    }
    return top;
  });
  expect(seen.across).toBeGreaterThan(1e-3);
  expect(seen.land).toBeLessThan(1e-5);
  expect(seen.other).toBeLessThan(1e-5);
});

test('no shadow of the old bridge falls on the fish', async ({ page }) => {
  await openStill(page);
  const [there, beside] = await page.evaluate(() => {
    const { m } = window as never as {
      m: {
        fish: { x: number; z: number; sx: Float32Array; sz: Float32Array }[];
        setFish(n: number): void;
        update(dt: number): void;
        render(full: boolean): void;
        targets: { fish: { f: WebGLFramebuffer; r: WebGLFramebuffer | null; w: number; h: number } };
      };
    };
    m.setFish(8);
    m.update(1 / 60);
    // The same fish in a row across the big pond: how bright are they, on average?
    return [-2.56, -3.3].map((z) => {
      m.fish.forEach((f, i) => {
        const dx = 1.1 + i * 0.14 - f.x,
          dz = z - f.z;
        f.sx.forEach((v, k) => (f.sx[k] = v + dx));
        f.sz.forEach((v, k) => (f.sz[k] = v + dz));
        f.x += dx;
        f.z += dz;
      });
      m.render(true);
      const canvas = document.querySelector('canvas')!,
        gl = canvas.getContext('webgl2')!,
        { width, height } = canvas,
        data = new Uint8Array(width * height * 4);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, m.targets.fish.r ?? m.targets.fish.f);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
      let light = 0,
        cover = 0;
      for (let i = 0; i < data.length; i += 4) {
        light += data[i] + data[i + 1] + data[i + 2];
        cover += data[i + 3];
      }
      return light / cover;
    });
  });
  expect(beside).toBeGreaterThan(0.3);
  expect(there / beside).toBeGreaterThan(0.85);
});

test('the garden is drawn smaller while the camera moves, and sharp again soon after', async ({ page }) => {
  await openStill(page);
  const seen = await page.evaluate(() => {
    const { m } = window as never as {
      m: {
        turnPlot(by: number, atOnce: boolean): void;
        zoomPlot(factor: number): void;
        resize(): void;
        cam: { moved: boolean };
        update(dt: number): void;
        render(full: boolean): void;
        targets: { garden: { w: number } };
      };
    };
    const canvas = document.querySelector('canvas')!,
      share = () => m.targets.garden.w / canvas.width,
      size = `${canvas.width}x${canvas.height}`,
      small = Object.assign(document.createElement('canvas'), { width: 192, height: 108 }).getContext('2d', {
        willReadFrequently: true,
      })!;
    const picture = () => {
      small.drawImage(canvas, 0, 0, 192, 108);
      return small.getImageData(0, 0, 192, 108).data;
    };
    // The first picture is sharp: nobody has moved the camera, although it counts as moved in new buffers.
    m.resize();
    m.cam.moved = true;
    m.render(false);
    const before = share();
    m.turnPlot(0.5, true);
    m.update(1 / 60);
    m.render(false);
    const moving = share();
    // A pointer that pauses for a moment does not make the picture jump between the two.
    for (let i = 0; i < 4; i++) m.render(false);
    const pausing = share();
    for (let i = 0; i < 20; i++) m.render(false);
    const after = share(),
      settled = picture();
    // Nothing of the view before the turn shines through.
    m.render(true);
    const anew = picture(),
      differs = settled.reduce((sum, v, i) => sum + Math.abs(v - anew[i]), 0) / settled.length;
    m.zoomPlot(9);
    for (let i = 0; i < 120; i++) m.update(1 / 60);
    m.render(false);
    return { before, moving, pausing, after, differs, far: share(), same: size === `${canvas.width}x${canvas.height}` };
  });
  expect(seen).toMatchObject({ before: 1, after: 1, same: true });
  expect(seen.moving).toBeLessThan(0.75);
  expect(seen.pausing).toBe(seen.moving);
  expect(seen.far).toBeLessThan(seen.moving);
  expect(seen.differs).toBeLessThan(1);
});
