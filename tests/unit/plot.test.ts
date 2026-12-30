import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fish, pond, setFish, stepFish, syncFry } from '@/domain/fish';
import { emptyCells, starterCells } from '@/domain/garden/cells';
import { followOrbit, setView, updateRect, viewport, worldToScreen } from '@/domain/camera';
import { tap } from '@/domain/interactions';
import { moveOrbit } from '@/domain/garden/orbit';
import { type Item, encodeCells } from '@/domain/garden/layout';
import { closePlot, garden, openPlot } from '@/domain/garden/plot';
import { pets } from '@/domain/pets';
import { basinAt, basins, shoreDist } from '@/domain/pond';
import { DEFAULTS, settings } from '@/domain/settings';
import { update } from '@/domain/update';
import { drops, ripple, world } from '@/domain/world';
import { STRIDE } from '@/engine/mesh';
import { gardenSlices } from '@/engine/scene';
import { itemModel } from '@/scenes/items';
import { plotScene } from '@/scenes/plot';

beforeEach(() => {
  openPlot();
  setFish(0);
  setFish(20);
});
afterEach(() => {
  vi.restoreAllMocks();
  setFish(0);
  closePlot();
  pond.pellets.length = drops.length = pond.fry.length = 0;
  pets.forEach((p) => (p.meals = 0));
  Object.assign(world, { wet: 0, raining: false });
  Object.assign(settings, DEFAULTS);
});

it('spreads the fish over the ponds by size', () => {
  const [a, b] = [...basins()].sort((p, q) => q.area - p.area);
  const count = (id: number) => fish.filter((f) => f.home === id).length;
  expect(count(a.id)).toBeGreaterThan(count(b.id));
  expect(count(b.id)).toBeGreaterThan(0);
  expect(count(a.id) + count(b.id)).toBe(20);
});
it('keeps every fish at home for ten minutes', () => {
  let away = 0,
    ashore = 0;
  for (let i = 0; i < 10 * 60 * 30; i++) {
    for (const f of fish) {
      stepFish(f, 1 / 30);
      const d = shoreDist(f.x, f.z);
      if (d < -0.15) ashore++;
      if (d > 0 && basinAt(f.x, f.z) !== f.home) away++;
    }
    drops.length = 0;
  }
  expect({ away, ashore }).toEqual({ away: 0, ashore: 0 });
});
it.each([
  [5.2, -6.2],
  [-5.5, -0.5],
])('swims the same with or without food it cannot reach', (x, z) => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5); // restored in afterEach
  const f = fish.find((q) => q.home === basinAt(0, -3))!,
    start = structuredClone(f);
  const swim = (food: boolean) => {
    Object.assign(f, structuredClone(start));
    pond.pellets.length = 0;
    if (food) pond.pellets.push({ x, z, h: 0, v: 0, t: 22 });
    for (let i = 0; i < 120; i++) stepFish(f, 1 / 60);
    return [f.x, f.z, f.a];
  };
  expect(swim(true)).toEqual(swim(false));
});
it('ignores food in the stream, whichever pond it lives in', () => {
  const food = { x: 3.35, z: -4.85, h: 0, v: 0, t: 22 };
  expect(shoreDist(food.x, food.z)).toBeGreaterThan(0);
  expect(basinAt(food.x, food.z)).toBe(0);
});
it('uses the starter ponds when none can hold a fish', () => {
  openPlot({ water: encodeCells(emptyCells()), items: [] });
  expect(basins()).toHaveLength(2);
  expect(garden).toEqual({ layout: { water: encodeCells(starterCells()), items: [] }, cells: starterCells() });
});
it('makes rings where the drop fell', () => {
  drops.length = 0;
  ripple(5, 1, 0.05, 0.01);
  expect(drops[0].slice(0, 2)).toEqual([13, 10]);
});
it('raises fry where their mother lives', () => {
  pets.forEach((p) => (p.meals = 100));
  syncFry();
  expect(pond.fry.length).toBeGreaterThan(0);
  for (const f of pond.fry) expect(f.home).toBe(fish.find((m) => m.id === f.mom)!.home);
});
it('rains on the water of the whole plot, and not on land', () => {
  Object.assign(world, { wet: 1, raining: true });
  const xs: number[] = [];
  for (let i = 0; i < 300; i++) {
    update(1 / 60);
    for (const [x, z, , a] of drops)
      if (a < 0) {
        xs.push(x - 8);
        expect(shoreDist(x - 8, z - 9)).toBeGreaterThan(-0.05);
      }
    drops.length = 0;
  }
  expect(Math.min(...xs)).toBeLessThan(-5);
  expect(Math.max(...xs)).toBeGreaterThan(5);
});
it('covers the plot and the land around it as far as the camera sees, with its water open', () => {
  const { d, n } = plotScene().ground;
  const at = (i: number) => [d[i * STRIDE], d[i * STRIDE + 1], d[i * STRIDE + 2]];
  const points = Array.from({ length: n }, (_, i) => at(i));
  // The camera stands up to 9.2 m behind its point and sees 20 m far and 12 m to each side.
  for (const [axis, low, high] of [
    [0, -8, 8],
    [2, -9, 3],
  ]) {
    expect(Math.min(...points.map((q) => q[axis]))).toBeLessThanOrEqual(low - 16.3);
    expect(Math.max(...points.map((q) => q[axis]))).toBeGreaterThanOrEqual(high + 16.3);
  }
  for (const [x, y, z] of points) expect(y > 0).toBe(shoreDist(x, z) <= 0);
});
it('draws a share of the leaves', () => {
  const items = [0, 1, 2].map((i): Item => ({ id: 'bush', x: 26 + i * 4, z: 8, turn: 0 }));
  openPlot({ ...garden.layout, items });
  Object.assign(viewport, { w: 960, h: 540 });
  followOrbit();
  updateRect();
  // Without the ground and the cores of the bushes.
  const { solid, leaves } = itemModel('bush'),
    bare = (plotScene().ground.cnt + 3 * solid!.cnt) / 3,
    triangles = (some: number) => gardenSlices(0, some).reduce((n, s) => n + s.weight, 0) - bare;
  expect(triangles(1)).toBe((3 * leaves!.n * leaves!.cnt) / 3);
  expect(triangles(0.5) / triangles(1)).toBeCloseTo(0.5, 2);
});
it('feeds one pond although food lies uneaten in another', () => {
  const inPond = (id: number) => pond.pellets.filter((p) => basinAt(p.x, p.z) === id).length;
  const lonely = basinAt(-5.5, -0.5),
    home = basinAt(0, -3);
  const throwFood = (x: number, z: number) => {
    moveOrbit(x, z);
    followOrbit();
    const [sx, sy] = worldToScreen(x, 0, z);
    tap(sx, sy);
  };
  Object.assign(viewport, { w: 960, h: 540 });
  updateRect();
  setView('pond', true);
  for (let i = 0; i < 5; i++) throwFood(-5.5, -0.5);
  expect(inPond(lonely)).toBe(30);
  throwFood(0, -3);
  expect(inPond(home)).toBe(6);
  expect(pond.pellets.length).toBe(30);
});
