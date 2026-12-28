import { describe, expect, it } from 'vitest';
import { createPacer, refreshesPerFrame } from '@/domain/pacing';
import { shareOut, type Slice } from '@/engine/layers';

describe('refreshesPerFrame', () => {
  it('keeps every picture up equally long, near 60 a second', () => {
    for (const [hz, n] of [
      [30, 1],
      [60, 1],
      [75, 1],
      [90, 1],
      [120, 2],
      [144, 2],
      [165, 3],
      [240, 4],
    ])
      expect(refreshesPerFrame(hz, 'auto'), `${hz} Hz`).toBe(n);
    expect(refreshesPerFrame(144, 'max')).toBe(1);
    expect(refreshesPerFrame(60, '30')).toBe(2);
  });
});

describe('createPacer', () => {
  /** Timestamps of a 144 Hz screen that wobble by up to a millisecond. */
  const wobble = [0.4, -0.7, 0.9, -0.2, -0.9, 0.6, 0.1, -0.3];
  it('learns the refresh rate and draws every second refresh at 144 Hz', () => {
    const pacer = createPacer(),
      drawn: number[] = [];
    let last = 0;
    for (let i = 1; i < 400; i++) {
      const now = i / 144 + wobble[i % 8] / 1000;
      if (pacer.tick(now - last, 'auto') && i > 200) drawn.push(i);
      last = now;
    }
    expect(pacer.hz).toBeGreaterThan(130);
    expect(new Set(drawn.slice(1).map((i, k) => i - drawn[k]))).toEqual(new Set([2]));
  });
  it('gives steady steps that still add up to the real time', () => {
    const pacer = createPacer();
    for (let i = 0; i < 64; i++) pacer.tick(1 / 60, 'auto');
    const steps: number[] = [];
    let last = 0,
      sum = 0;
    for (let i = 1; i <= 600; i++) {
      const now = i / 60 + wobble[i % 8] / 1000,
        step = pacer.steady(now - last);
      last = now;
      sum += step;
      steps.push(step);
    }
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(0.0004);
    expect(sum).toBeCloseTo(last, 2);
  });
  it('does not hide a real delay', () => {
    const pacer = createPacer();
    for (let i = 0; i < 64; i++) pacer.tick(1 / 60, 'auto');
    expect(pacer.steady(3 / 60)).toBeCloseTo(3 / 60, 4);
  });
});

describe('shareOut', () => {
  const slice = (weight: number): Slice => ({ weight, draw() {} });
  it('spreads the work evenly and draws every slice once', () => {
    const slices = Array.from({ length: 40 }, (_, i) => slice(100 + (i % 5) * 20)),
      frames = shareOut(slices, 3),
      work = frames.map((f) => f.reduce((sum, s) => sum + s.weight, 0));
    expect(frames.flat()).toEqual(slices);
    expect(Math.max(...work) / Math.min(...work)).toBeLessThan(1.15);
  });
  it('copes with nothing to draw', () => {
    expect(shareOut([], 3)).toEqual([[], [], []]);
  });
});
