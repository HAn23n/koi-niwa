/** The frame loop: simulate, move the water in fixed steps, draw, and lower the quality when frames come late. */
import { quality, TIERS, pickTier } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { update } from '@/domain/update';
import { render } from '@/engine/renderer';
import { resize } from '@/engine/viewport';
import { simStep } from '@/engine/water';
import { saveTier } from '@/services/storage';
import { clamp } from '@/shared/math';

const STEP = 1 / 60;
const MAX_FRAME = 0.05;
/** A frame slower than this counts against the device. */
const LATE = 0.0235;
const WARM_UP = 30;
const PATIENCE = 32;
const MIN_SCALE = 0.6;

export interface Loop {
  start(): void;
  stop(): void;
  /** Refits the canvas at the start of the next frame, so it is never shown empty. */
  fit(): void;
  readonly running: boolean;
}

export function createLoop(afterFrame: () => void, onError: (error: unknown) => void): Loop {
  let request = 0,
    last = 0,
    pending = 0,
    late = 0,
    frames = 0,
    refit = false;

  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    const raw = Math.max(0, (now - last) / 1000),
      dt = clamp(raw, 0, MAX_FRAME);
    last = now;
    try {
      if (refit) {
        refit = false;
        resize();
      }
      update(dt);
      pending = Math.min(pending + dt, MAX_FRAME);
      for (; pending >= STEP; pending -= STEP) simStep();
      render(false);
      afterFrame();
      if (++frames > WARM_UP && raw < 0.2 && settings.quality === 'auto') watchSpeed(raw);
    } catch (error) {
      stop();
      onError(error);
    }
  };

  /** Late frames add up and good ones pay back, so a single hiccup never costs quality. */
  function watchSpeed(raw: number) {
    late = Math.max(0, late + (raw > LATE ? 1 : -0.5));
    if (late <= PATIENCE) return;
    late = 0;
    if (quality.auto < TIERS.length - 1) {
      frames = 0;
      saveTier(++quality.auto);
      pickTier();
      resize();
    } else if (quality.scale > MIN_SCALE) {
      quality.scale *= 0.85;
      resize();
    }
  }

  function stop() {
    cancelAnimationFrame(request);
    request = 0;
  }

  return {
    start() {
      if (request) return;
      late = frames = pending = 0;
      last = performance.now();
      request = requestAnimationFrame(frame);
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
