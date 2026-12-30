/** Nothing may pile up: not on the graphics card, not in memory, not in the audio engine. */
import { liveObjects, measure, openLab } from '../support/lab';
import { expect, test } from '../support/pond';

const total = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0);

test.beforeEach(({ page }) => openLab(page));

test('starting and stopping leaves nothing behind', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const cycle = () =>
    page.evaluate(async () => {
      const [{ startPond }, { app }, { createOverlay }, { listenerCount }] = await Promise.all([
        import('/src/app/pond.ts' as string),
        import('/src/app/state.ts' as string),
        import('/src/ui/overlay.ts' as string),
        import('/src/domain/events.ts' as string),
      ]);
      const pond = startPond(document.querySelector('canvas')!, createOverlay);
      await new Promise<void>((done, fail) => {
        const off = app.subscribe(() => {
          const { status } = app.get();
          if (status !== 'ready' && status !== 'error') return;
          off();
          if (status === 'ready') done();
          else fail(new Error('The pond did not start'));
        });
      });
      await new Promise((done) => setTimeout(done, 700));
      const running = Object.values((window as never as { live: Record<string, Set<unknown>> }).live).reduce(
        (n, s) => n + s.size,
        0,
      );
      pond.dispose();
      let frames = 0;
      const render = requestAnimationFrame;
      window.requestAnimationFrame = (fn) => {
        frames++;
        return render(fn);
      };
      await new Promise((done) => setTimeout(done, 300));
      window.requestAnimationFrame = render;
      return { running, frames, listening: listenerCount() };
    });

  await cycle();
  const first = await measure(cdp);
  for (let i = 0; i < 5; i++) {
    expect(await cycle()).toEqual({ running: expect.any(Number), frames: 0, listening: 0 });
    expect(await liveObjects(page)).toEqual({
      Texture: 0,
      Buffer: 0,
      Framebuffer: 0,
      Renderbuffer: 0,
      Program: 0,
      Shader: 0,
      VertexArray: 0,
    });
  }
  const last = await measure(cdp);
  console.log('start/stop x5', first, last);
  expect(last.listeners).toBeLessThanOrEqual(first.listeners);
  expect(last.nodes).toBeLessThanOrEqual(first.nodes + 2);
  expect(last.heapMB - first.heapMB).toBeLessThan(3);
});

test('stopping halfway through loading is clean too', async ({ page }) => {
  for (const wait of [0, 40, 250, 900]) {
    await page.evaluate(async (ms) => {
      const { startPond } = await import('/src/app/pond.ts' as string),
        { createOverlay } = await import('/src/ui/overlay.ts' as string);
      const pond = startPond(document.querySelector('canvas')!, createOverlay);
      await new Promise((done) => setTimeout(done, ms));
      pond.dispose();
      await new Promise((done) => setTimeout(done, 1500));
    }, wait);
    expect(total(await liveObjects(page)), `stopped after ${wait} ms`).toBe(0);
  }
});

test('the new plot leaves nothing behind', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    const { running, all } = await page.evaluate(async () => {
      const load = (path: string) => import(`/src/${path}.ts`);
      const [{ startPond }, { app }, { createOverlay }, { openPlot, garden }, { plotScene }, { itemModel }, gpu] =
        await Promise.all(
          [
            'app/pond',
            'app/state',
            'ui/overlay',
            'domain/garden/plot',
            'scenes/plot',
            'scenes/items/index',
            'engine/gpu',
          ].map(load),
        );
      openPlot();
      openPlot({ ...garden.layout, items: [{ id: 'bush', x: 30, z: 8, turn: 1 }] });
      const pond = startPond(document.querySelector('canvas')!, createOverlay);
      await new Promise<void>((done) => {
        const off = app.subscribe(() => {
          if (app.get().status !== 'ready') return;
          off();
          done();
        });
      });
      await new Promise((done) => setTimeout(done, 700));
      const running = gpu.resourceCount();
      // These build what the pond has not, and that would add to the count.
      plotScene();
      itemModel('bush');
      const all = gpu.resourceCount();
      pond.dispose();
      return { running, all };
    });
    // The running pond had built both the plot and the bush.
    expect(running).toBe(all);
    expect(total(await liveObjects(page))).toBe(0);
  }
});

test('hours of use stay flat: seasons, resizing, wallpapers and time', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.evaluate(async () => {
    // Drive the pond by hand: no frame loop, so simulated time runs as fast as the machine allows.
    window.requestAnimationFrame = () => 0;
    const load = (path: string) => import(`/src/${path}.ts`);
    const m = Object.assign(
      {},
      ...(await Promise.all(
        [
          'app/pond',
          'app/state',
          'ui/overlay',
          'domain/settings',
          'domain/update',
          'domain/world',
          'domain/interactions',
          'domain/wishes',
          'engine/renderer',
          'engine/water',
          'engine/viewport',
          'app/actions',
          'services/wallpaper',
          'scenes/seasons/index',
        ].map(load),
      )),
    );
    m.startPond(document.querySelector('canvas')!, m.createOverlay);
    await new Promise<void>((done) => {
      const off = m.app.subscribe(() => {
        if (m.app.get().status === 'ready') {
          off();
          done();
        }
      });
    });
    (window as never as { round: unknown }).round = async (n: number) => {
      for (const theme of ['sakura', 'autumn', 'winter', 'garden']) {
        m.changeSettings({
          theme,
          weather: n % 2 ? 'rain' : 'clear',
          time: ['dawn', 'day', 'dusk', 'night'][n % 4],
          view: ['pond', 'low', 'under'][n % 3],
          fishN: 5 + (n % 15),
          quality: (['auto', 'sharp', 'custom', 'eco'] as const)[n % 4],
          gSway: n % 8 < 4 ? 'full' : 'smooth',
        });
        m.sendWish(`w${n}`, n % 4);
        m.tap(120 + n * 3, 110);
        for (let i = 0; i < 60 * 20 * 5; i++) {
          m.update(1 / 20);
          if (i % 40 === 0) {
            m.simStep();
            m.world.time % 1 < 0.02 && m.render(false);
          }
          m.drops.length = Math.min(m.drops.length, 40);
        }
        m.render(true);
        document.querySelector('canvas')!.style.width = `${300 + ((n * 37) % 80)}px`;
        m.resize();
        m.render(true);
      }
      if (n % 3 === 0) await m.capture('pc', 0.5);
      return m.loadedSeasons();
    };
  });
  const round = (n: number) =>
    page.evaluate((i) => (window as never as { round(n: number): Promise<string[]> }).round(i), n);

  for (let n = 0; n < 3; n++) await round(n);
  const objects = await liveObjects(page),
    first = await measure(cdp);
  // Nine more rounds of four seasons, five minutes each: three hours.
  for (let n = 3; n < 12; n++) expect((await round(n)).length).toBeLessThanOrEqual(2);
  const last = await measure(cdp);
  console.log('three simulated hours', first, last, objects);
  expect(await liveObjects(page)).toEqual(objects);
  expect(last.heapMB - first.heapMB).toBeLessThan(4);
  expect(last.nodes).toBeLessThanOrEqual(first.nodes + 4);
});

test('music does not pile up audio nodes', async ({ page }) => {
  test.setTimeout(8 * 60_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.evaluate(async () => {
    const { createAudio } = await import('/src/services/audio/audio.ts' as string),
      { settings } = await import('/src/domain/settings.ts' as string);
    const audio = createAudio(() => {});
    Object.assign(window, { audio, settings });
    settings.track = 'lofi';
    audio.toggle();
  });
  const wait = (s: number) => page.waitForTimeout(s * 1000);
  // Finished notes are swept up in batches, so single readings jump about. The lowest of several is what stays alive.
  const lowest = async () => {
    let low = Infinity;
    for (let i = 0; i < 10; i++) {
      await wait(2);
      low = Math.min(low, (await measure(cdp)).audio);
    }
    return low;
  };
  await wait(10);
  const early = await lowest();
  await wait(20);
  const late = await lowest();
  console.log('audio nodes alive while playing', early, late);
  expect(late).toBeLessThan(early * 1.5);

  // Changing records quickly drops the old ones.
  for (const track of ['piano', 'box', 'moon', 'ranat', 'garden', 'sakura', 'lofi']) {
    await page.evaluate((t) => {
      const w = window as never as { settings: { track: string }; audio: { sync(): void } };
      w.settings.track = t;
      w.audio.sync();
    }, track);
    await wait(1);
  }
  await wait(5);
  expect(await lowest()).toBeLessThan(early * 1.5);
  await page.evaluate(() => (window as never as { audio: { dispose(): void } }).audio.dispose());
  await wait(2);
  const after = (await measure(cdp)).audio;
  console.log('after closing', after);
  expect(after).toBeLessThan(20);
});
