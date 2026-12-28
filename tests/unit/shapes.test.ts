import { expect, it } from 'vitest';
import { inView, viewport } from '@/domain/camera';
import { curve } from '@/scenes/actors/fish';

it('draws a curve through its points without overshooting them', () => {
  const f = curve([
    [0, 0],
    [0.2, 0.9],
    [0.5, 1],
    [1, 0.1],
  ]);
  expect([f(0), f(0.2), f(0.5), f(1)]).toEqual([0, 0.9, 1, 0.1].map((v) => expect.closeTo(v, 9)));
  for (let x = 0; x <= 1; x += 0.01) {
    expect(f(x)).toBeGreaterThanOrEqual(0);
    expect(f(x)).toBeLessThanOrEqual(1 + 1e-9);
  }
});

it('leaves out what the camera cannot see', () => {
  const box = (x: number, z: number) =>
    [
      [x - 0.1, 0, z - 0.1],
      [x + 0.1, 0.2, z + 0.1],
    ] as const;
  viewport.rect = [0, 0, 1, 1];
  expect(inView(...box(0, -2.6))).toBe(true);
  expect(inView(...box(-9, -2.6))).toBe(false);
  // Something as large as the whole view contains it without a corner inside.
  expect(inView([-9, -1, -9], [9, 0.5, -1.5])).toBe(true);
  // A phone held upright shows only a strip of the garden.
  viewport.rect = [0.4, 0, 0.2, 1];
  expect(inView(...box(-1.5, -2.6))).toBe(false);
});
