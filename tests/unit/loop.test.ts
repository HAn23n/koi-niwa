import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createLoop } from '@/app/loop';
import { cam } from '@/domain/camera';
import { orbit, resetOrbit, turnPlot } from '@/domain/garden/orbit';
import { closePlot, openPlot } from '@/domain/garden/plot';
import { quality } from '@/domain/quality';
import { DEFAULTS, settings } from '@/domain/settings';

// The graphics card is not here; what the loop decides is.
vi.mock('@/engine/renderer', () => ({ render: () => (cam.moved = false) }));
vi.mock('@/engine/viewport', () => ({ resize: () => {} }));
vi.mock('@/engine/water', () => ({ simStep: () => {}, water: {} }));

let next: FrameRequestCallback, now: number;
beforeEach(() => {
  now = 1000;
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => ((next = fn), 1));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.stubGlobal('devicePixelRatio', 1);
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  Object.assign(settings, DEFAULTS, { adapt: true });
  openPlot();
  resetOrbit();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  closePlot();
  Object.assign(quality, { auto: 0, scale: 1 });
});

/** Runs the loop on a card that takes 17 ms for a still picture and 36 ms while the camera moves. */
function run(frames: number, still: number, beforeFrame: (i: number) => void = () => {}) {
  const errors: unknown[] = [];
  createLoop(
    () => {},
    (e) => errors.push(e),
  ).start();
  for (let i = 0; i < frames; i++) {
    beforeFrame(i);
    const yaw = orbit.yaw;
    next(now);
    now += orbit.yaw === yaw ? still : 36;
  }
  expect(errors).toEqual([]);
}

it('keeps the quality when only the moving camera is slow', () => {
  // Turns again and again, and comes to rest in between.
  run(900, 17, (i) => i % 300 < 60 && turnPlot(0.01));
  expect(quality).toEqual({ auto: 0, scale: 1 });
});
it('still lowers the quality when the standing picture is slow', () => {
  run(300, 36);
  expect(quality.auto).toBeGreaterThan(0);
});
