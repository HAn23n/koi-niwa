/**
 * Starts the pond and shuts it down again.
 *
 * Start: open the graphics context, grow the garden, compile the shaders, show the first frame, then run. Each step
 * lets the browser breathe, so the loading screen stays alive.
 */
import { birdShapes } from '@/scenes/actors/bird';
import { catShapes } from '@/scenes/actors/cat';
import { turtleShapes } from '@/scenes/actors/turtle';
import { visitorShapes } from '@/scenes/actors/visitors';
import { corner } from '@/scenes/corner';
import { decor } from '@/scenes/decor';
import { gardenBase } from '@/scenes/ground';
import { plotScene } from '@/scenes/plot';
import { props } from '@/scenes/props';
import { currentSeason } from '@/scenes/seasons';
import { breath, breathStop } from '@/domain/breath';
import { scatterLeaves } from '@/domain/leaves';
import { place } from '@/domain/place';
import { pickGraphics, quality } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { resetSky } from '@/domain/sky';
import { world } from '@/domain/world';
import { createResources, destroyResources, NoWebGLError, openContext } from '@/engine/gpu';
import { cardName, isIntegrated } from '@/engine/meter';
import { render } from '@/engine/renderer';
import { resize } from '@/engine/viewport';
import { createAudio } from '@/services/audio/audio';
import { flushSave, loadTier, rememberPlace, saveSoon } from '@/services/storage';
import { applySettings, resetApplied } from './applySettings';
import { connectEvents } from './connectEvents';
import { listenToCanvas } from './input';
import { runLiveWeather } from './liveWeather';
import { createLoop, type Loop } from './loop';
import { guardContext } from './recovery';
import { session } from './session';
import { runSpotify } from './spotify';
import { app } from './state';

/** Lets the browser paint before the next piece of work. */
const breathe = () =>
  new Promise<void>((done) => {
    setTimeout(done, 0);
  });
const isPhone = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 1000;

export interface Pond {
  dispose(): void;
}

export function startPond(
  canvas: HTMLCanvasElement,
  overlay: (canvas: HTMLCanvasElement) => { frame(): void; dispose(): void },
): Pond {
  const abort = new AbortController(),
    { signal } = abort;
  const cleanups: (() => void)[] = [];

  const fail = (error: unknown) => {
    if (signal.aborted) return;
    console.error(error);
    app.set({ status: error instanceof NoWebGLError ? 'unsupported' : 'error' });
  };

  async function boot() {
    app.set({ status: 'loading' });
    openContext(canvas);
    const name = cardName(),
      integrated = isIntegrated(name);
    app.set({ card: { name, integrated } });
    quality.auto = Math.max(isPhone() || integrated ? 1 : 0, loadTier());
    quality.scale = 1;
    pickGraphics(devicePixelRatio);
    resetSky();
    // Growing the garden is the first third of the bar, compiling the shaders most of the rest.
    const steps =
      place.kind === 'mine'
        ? [plotScene]
        : [gardenBase, decor, corner, currentSeason, catShapes, turtleShapes, birdShapes, visitorShapes, props];
    for (const [i, step] of steps.entries()) {
      app.set({ loaded: (i / steps.length) * 0.35 });
      await breathe();
      if (signal.aborted) return;
      step();
    }
    const created = await createResources(signal, (done) => app.set({ loaded: 0.35 + done * 0.6 }));
    if (signal.aborted) return;
    if (!created) throw new Error('The graphics context was lost while starting');

    app.set({ loaded: 0.95 });
    await breathe();
    if (signal.aborted) return;
    resize();
    resetApplied();
    applySettings();
    scatterLeaves();
    render(true);

    const layer = overlay(canvas),
      loop = createLoop(layer.frame, fail);
    cleanups.push(loop.stop, layer.dispose, connectEvents(), guardContext(canvas, loop, signal));
    connectBrowser(loop);
    listenToCanvas(canvas, signal);
    app.set({ status: 'ready' });
    loop.start();
    rememberPlace();
  }

  function connectBrowser(loop: Loop) {
    const audio = createAudio((playing) => {
      settings.sound = playing;
      app.set({ playing, settings: { ...settings } });
      saveSoon();
    });
    session.audio = audio;
    session.refreshWeather = runLiveWeather(signal);
    runSpotify(signal);
    cleanups.push(() => audio.dispose());

    // Sound was on last time: browsers allow it again only after the first touch.
    if (settings.sound) {
      const types = ['click', 'keydown'] as const;
      const start = () => {
        for (const type of types) removeEventListener(type, start);
        if (!audio.on) audio.toggle();
      };
      for (const type of types) addEventListener(type, start, { signal });
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const readMotion = () => {
      world.reducedMotion = motion.matches;
    };
    readMotion();
    motion.addEventListener('change', readMotion, { signal });

    const fit = new ResizeObserver(() => {
      loop.fit();
    });
    fit.observe(canvas);
    cleanups.push(() => fit.disconnect());

    document.addEventListener(
      'visibilitychange',
      () => {
        audio.setHidden(document.hidden);
        if (document.hidden) flushSave();
      },
      { signal },
    );
    addEventListener('pagehide', flushSave, { signal });
  }

  boot().catch(fail);

  return {
    dispose() {
      abort.abort();
      if (breath.on) breathStop();
      flushSave();
      for (const cleanup of cleanups.reverse()) cleanup();
      cleanups.length = 0;
      destroyResources();
      session.audio = session.refreshWeather = null;
    },
  };
}
