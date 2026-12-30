/** The frame loop: simulate, move the water in fixed steps, draw, and lower the quality when frames come late. */
import { cam } from '@/domain/camera';
import { createPacer } from '@/domain/pacing';
import { place } from '@/domain/place';
import { graphics, pickGraphics, PROFILES, quality } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { update } from '@/domain/update';
import { gl } from '@/engine/gpu';
import { cardName, startMeter, stopMeter } from '@/engine/meter';
import { render } from '@/engine/renderer';
import { resize } from '@/engine/viewport';
import { simStep, water } from '@/engine/water';
import { saveTier } from '@/services/storage';
import { clamp } from '@/shared/math';
import { app } from './state';

const STEP = 1 / 60;
const MAX_FRAME = 0.05;
/** A frame slower than this counts against the device: at 60 a second, and when the player asked for 30. */
const LATE = 0.0235;
const LATE_AT_30 = 0.042;
const WARM_UP = 30;
const PATIENCE = 32;
const MIN_SCALE = 0.5;
const STATS_EVERY = 0.5;

export interface Loop {
  start(): void;
  stop(): void;
  /** Refits the canvas at the start of the next frame, so it is never shown empty. */
  fit(): void;
  readonly running: boolean;
}

export function createLoop(afterFrame: () => void, onError: (error: unknown) => void): Loop {
  const pacer = createPacer();
  let request = 0,
    lastTick = 0,
    last = 0,
    pending = 0,
    late = 0,
    frames = 0,
    refit = false,
    /** The plot's camera moved in the last frame, whose cost the next one feels. */
    moved = false,
    counted = { frames: 0, time: 0, cpu: 0 };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const gap = (now - lastTick) / 1000;
    lastTick = now;
    if (!pacer.tick(gap, settings.fps)) return;
    const elapsed = Math.max(0, (now - last) / 1000);
    last = now;
    try {
      frame(elapsed);
    } catch (error) {
      stop();
      onError(error);
    }
  };

  function frame(elapsed: number) {
    const began = performance.now(),
      dt = clamp(pacer.steady(elapsed), 0, MAX_FRAME);
    if (refit) {
      refit = false;
      resize();
    }
    if (settings.stats) startMeter();
    update(dt);
    pending = Math.min(pending + dt, MAX_FRAME);
    for (; pending >= STEP; pending -= STEP) simStep();
    water.mix = pending / STEP;
    const moves = place.kind === 'mine' && cam.moved;
    render(false);
    if (settings.stats) publishStats(elapsed, began, stopMeter());
    afterFrame();
    // Moving over the plot costs twice a standing picture, and must not lower that one for the rest of the visit.
    if (++frames > WARM_UP && elapsed < 0.2 && settings.adapt && !moves && !moved) watchSpeed(elapsed);
    moved = moves;
  }

  /** Late frames add up and good ones pay back, so a single hiccup never costs quality. */
  function watchSpeed(elapsed: number) {
    late = Math.max(0, late + (elapsed > (settings.fps === '30' ? LATE_AT_30 : LATE) ? 1 : -0.5));
    if (late <= PATIENCE) return;
    late = frames = 0;
    if (settings.quality === 'auto' && quality.auto < PROFILES.length - 1) {
      saveTier(++quality.auto);
      pickGraphics(devicePixelRatio);
      resize();
    } else if (quality.scale > MIN_SCALE) {
      quality.scale = Math.max(MIN_SCALE, quality.scale * 0.85);
      resize();
    }
  }

  function publishStats(elapsed: number, began: number, gpu: number | null) {
    counted.frames++;
    counted.time += elapsed;
    counted.cpu += performance.now() - began;
    if (counted.time < STATS_EVERY) return;
    app.set({
      stats: {
        fps: Math.round(counted.frames / counted.time),
        hz: Math.round(pacer.hz),
        cpu: counted.cpu / counted.frames,
        gpu,
        width: gl.drawingBufferWidth,
        height: gl.drawingBufferHeight,
        msaa: graphics.msaa,
        lowered: quality.scale < 1,
        card: cardName(),
      },
    });
    counted = { frames: 0, time: 0, cpu: 0 };
  }

  function stop() {
    cancelAnimationFrame(request);
    request = 0;
  }

  return {
    start() {
      if (request) return;
      late = frames = pending = 0;
      pacer.reset();
      last = lastTick = performance.now();
      request = requestAnimationFrame(tick);
    },
    stop,
    fit() {
      refit = true;
    },
    get running() {
      return request !== 0;
    },
  };
}
