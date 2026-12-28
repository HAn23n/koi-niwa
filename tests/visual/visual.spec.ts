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

for (const [name, scene] of Object.entries(SCENES)) {
  test(name, async ({ page }) => {
    await openLab(page);
    const picture = await page.evaluate(async (patch) => {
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
      m.render(true);
      return canvas.toDataURL('image/jpeg', 0.9);
    }, scene);
    expect(Buffer.from(picture.split(',')[1], 'base64')).toMatchSnapshot(`${name}.jpg`, {
      threshold: 0.15,
      maxDiffPixelRatio: 0.02,
    });
  });
}
