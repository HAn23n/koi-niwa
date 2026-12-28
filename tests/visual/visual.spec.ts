/**
 * Draws fixed moments with fixed random numbers and compares them with stored pictures. Before these were stored,
 * 16 scenes were compared pixel for pixel with the single-file version this project grew out of.
 *
 * After an intended change to the look: npm run test:visual -- --update-snapshots, then look at the new pictures.
 */
import type { Settings } from '../../src/domain/settings';
import { openLab } from '../support/lab';
import { expect, test } from '../support/pond';

const SCENES: Record<string, Partial<Settings>> = {
  'garden-day': {},
  'garden-dawn-mist': { time: 'dawn', weather: 'mist' },
  'garden-dusk': { time: 'dusk' },
  'garden-night': { time: 'night', fireflies: 40 },
  'garden-rain': { weather: 'rain' },
  'sakura-day': { theme: 'sakura' },
  'sakura-night': { theme: 'sakura', time: 'night' },
  'autumn-dusk': { theme: 'autumn', time: 'dusk' },
  'winter-day': { theme: 'winter' },
  'winter-night-storm': { theme: 'winter', time: 'night', weather: 'rain' },
  'low-garden': { view: 'low' },
  'low-autumn': { view: 'low', theme: 'autumn' },
  'under-day': { view: 'under' },
  'under-night': { view: 'under', time: 'night' },
  'many-black-cat': { fishN: 20, coat: 'black', face: 'round' },
  'no-decor': {
    lotus: false,
    toro: false,
    shishi: false,
    cat: false,
    turtle: false,
    lamps: false,
    frog: false,
    moss: 0,
    duck: 0,
  },
};

/** Close-ups of the animals: [x, y, z, width] in metres, and what to set up first. */
const CLOSE: Record<string, { at: [number, number, number, number]; scene?: Partial<Settings> }> = {
  koi: { at: [-0.4, -0.05, -2.6, 1.7] },
  turtle: { at: [0.2, 0.08, -2.25, 0.4] },
  kingfisher: { at: [-0.33, 0.6, -4.27, 0.4] },
};
const all = [
  ...Object.entries(SCENES).map(([name, scene]) => ({ name, scene, at: null })),
  ...Object.entries(CLOSE).map(([name, { at, scene = {} }]) => ({ name: `close-${name}`, scene, at })),
];

for (const { name, scene, at } of all) {
  test(name, async ({ page }) => {
    // A fixed date, so the moon keeps one shape.
    await page.clock.setFixedTime(new Date('2026-01-03T12:00:00Z'));
    await openLab(page);
    const picture = await page.evaluate(
      async ([patch, close]) => {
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
              'app/applySettings',
              'ui/overlay',
              'domain/settings',
              'domain/update',
              'domain/fish',
              'domain/leaves',
              'domain/world',
              'domain/sky',
              'domain/camera',
              'domain/animals/cat',
              'domain/animals/turtle',
              'domain/animals/bird',
              'domain/animals/frog',
              'engine/renderer',
              'engine/water',
              'engine/shadow',
            ].map(load),
          )),
        );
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
        // Five seconds in which nothing rare happens by chance.
        m.cat.t = m.turtle.t = m.bird.t = m.frog.t = m.world.nextBolt = 60;
        m.drift.gustTimer = 60;
        for (let i = 0; i < 300; i++) {
          m.update(1 / 60);
          m.simStep();
        }
        if (close) {
          // Six koi of every pattern side by side, a turtle in the sun, a bird on its perch.
          m.fish.forEach((f: import('../../src/domain/fish').Fish, i: number) => {
            const a = 0.35 + (i % 2) * 0.5;
            Object.assign(f, { kind: i, y: -0.04, L: 0.5, bend: 0, sp: 0.14 });
            for (let j = 0; j < f.sx.length; j++) {
              f.sx[j] = close[0] + ((i % 3) - 1) * 0.55 + (0.25 - (0.5 * j) / 21) * Math.cos(a);
              f.sz[j] = close[2] + (i < 3 ? -0.25 : 0.25) + (0.25 - (0.5 * j) / 21) * Math.sin(a);
            }
          });
          m.turtle.yaw = 0.5;
          Object.assign(m.bird, { st: 'sit', t: 60, yaw: 0.1, look: 0.1 });
          m.update(0);
          const [px, py, depth] = m.camPix(close[0], close[1], close[2]),
            w = (close[3] * 1700) / depth / 2048;
          m.viewport.rect = [px / 2048 - w / 2, py / 1152 - w / 2, w, w];
        }
        m.render(true);
        return canvas.toDataURL('image/jpeg', 0.9);
      },
      [scene, at] as const,
    );
    expect(Buffer.from(picture.split(',')[1], 'base64')).toMatchSnapshot(`${name}.jpg`, {
      threshold: 0.15,
      maxDiffPixelRatio: 0.02,
    });
  });
}
