import { afterEach, expect, it } from 'vitest';
import { COLS, emptyCells, starterCells } from '@/domain/garden/cells';
import { buildShore } from '@/domain/garden/ponds';
import { choosePlace } from '@/domain/place';
import { basinAt, basins, randomSpot, setShore, shoreDist } from '@/domain/pond';

afterEach(() => {
  setShore(null);
  choosePlace('classic');
});

const block = () => {
  // 4 x 3 metres of water around the middle of the plot
  const c = emptyCells();
  for (let j = 18; j < 30; j++) for (let i = 24; i < 40; i++) c[j * COLS + i] = 1;
  return c;
};
it('measures the way to the shore', () => {
  setShore(buildShore(block()));
  expect(Math.abs(shoreDist(0, -3) - 1.5)).toBeLessThan(0.08);
  expect(Math.abs(shoreDist(-1.5, -3) - 0.5)).toBeLessThan(0.05);
  expect(Math.abs(shoreDist(-2.5, -3) + 0.5)).toBeLessThan(0.05);
});
it('rounds corners', () => {
  setShore(buildShore(block()));
  expect(shoreDist(-1.97, -4.47)).toBeLessThan(0);
});
it('keeps two basins apart although a stream joins them', () => {
  setShore(buildShore(starterCells()));
  expect(basins()).toHaveLength(2);
  const big = basinAt(0, -3),
    small = basinAt(5.2, -6.2);
  expect(big && small && big !== small).toBeTruthy();
  expect(shoreDist(3.35, -4.85)).toBeGreaterThan(0); // the stream is water
});
it('gives a pond too small for fish no number', () => {
  setShore(buildShore(starterCells()));
  expect(shoreDist(-5.5, -0.5)).toBeGreaterThan(0);
  expect(basinAt(-5.5, -0.5)).toBe(0);
});
it('keeps land around the edge of the plot', () => {
  setShore(buildShore(emptyCells().fill(1)));
  for (const [x, z] of [
    [-7.95, -3],
    [7.95, -3],
    [0, -8.95],
    [0, 2.95],
  ])
    expect(shoreDist(x, z)).toBeLessThan(0);
});
it('offers spots in the basin that was asked for', () => {
  setShore(buildShore(starterCells()));
  for (const b of basins())
    for (let i = 0; i < 200; i++) {
      const [x, z] = randomSpot(b.id);
      expect(basinAt(x, z)).toBe(b.id);
      expect(shoreDist(x, z)).toBeGreaterThan(0.25);
    }
});
it('leaves the classic pond as it was', () => {
  const before = shoreDist(-0.4, -2.6);
  setShore(buildShore(starterCells()));
  setShore(null);
  expect(shoreDist(-0.4, -2.6)).toBe(before);
  expect(basins()).toEqual([]);
  expect(basinAt(-0.4, -2.6)).toBe(0);
});
