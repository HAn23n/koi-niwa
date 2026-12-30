import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { boats } from '@/domain/boats';
import { on } from '@/domain/events';
import { type Fish, fish, pond, setFish, settleFish, stepFish, syncFry } from '@/domain/fish';
import type { ItemId } from '@/domain/garden/catalog';
import { emptyCells, paint } from '@/domain/garden/cells';
import { type Item, type Layout, type Turn, encodeCells, itemCentre } from '@/domain/garden/layout';
import { closePlot, garden, openPlot, setLayout } from '@/domain/garden/plot';
import { whyNot, withItem } from '@/domain/garden/rules';
import { pets } from '@/domain/pets';
import { basinAt, basins, clearance, randomSpot, shoreDist, stage, swimDist } from '@/domain/pond';
import { DEFAULTS, settings } from '@/domain/settings';
import { wishes } from '@/domain/wishes';
import { drops } from '@/domain/world';
import { plotScene, reshapeGround } from '@/scenes/plot';

beforeEach(() => {
  let seed = 4711;
  vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
  openPlot();
  setFish(0);
  setFish(20);
});
afterEach(() => {
  vi.restoreAllMocks();
  setFish(0);
  closePlot();
  pond.pellets.length = drops.length = pond.fry.length = boats.length = wishes.length = 0;
  pets.forEach((p) => (p.meals = 0));
  Object.assign(settings, DEFAULTS);
});

/** The open garden with a round pond dug (1) or filled (0) in. */
function brushed(x: number, z: number, r: number, value: 0 | 1): Layout {
  const cells = garden.cells.slice();
  paint(cells, x, z, r, value);
  return { water: encodeCells(cells), items: garden.layout.items };
}
const brush = (...stroke: Parameters<typeof brushed>) => setLayout(brushed(...stroke));
/** A garden of round ponds. */
function ponds(...dug: [x: number, z: number, r: number][]): Layout {
  const cells = emptyCells();
  for (const [x, z, r] of dug) paint(cells, x, z, r, 1);
  return { water: encodeCells(cells), items: [] };
}
/** Puts an item down where the rules allow it. */
function put(id: ItemId, x: number, z: number, turn: Turn = 0) {
  const item: Item = { id, x, z, turn };
  expect(whyNot(garden.layout, item)).toBeNull();
  setLayout(withItem(garden.layout, item));
  return itemCentre(item);
}
const where = (f: Fish) => [f.x, f.z, ...f.sx, ...f.sz];
const atHome = () => fish.every((f) => f.home > 0 && basinAt(f.x, f.z) === f.home);
const bodyInWater = (f: Fish) => f.sx.every((x, j) => shoreDist(x, f.sz[j]) > 0);
const count = (id: number) => fish.filter((f) => f.home === id).length;

function swimAMinute() {
  let away = 0,
    ashore = 0;
  for (let i = 0; i < 60 * 30; i++) {
    for (const f of fish) {
      stepFish(f, 1 / 30);
      const d = shoreDist(f.x, f.z);
      if (d < -0.15) ashore++;
      if (d > 0 && basinAt(f.x, f.z) !== f.home) away++;
    }
    drops.length = 0;
  }
  return { away, ashore };
}

it('leaves the fish of other ponds where they are when a new pond is dug', () => {
  const before = fish.map(where),
    big = basinAt(0, -3);
  brush(-6.5, -7.5, 1, 1);
  expect(basins()).toHaveLength(3);
  expect(basinAt(-6.5, -7.5)).toBe(1);
  expect(basinAt(0, -3)).not.toBe(big); // the numbers moved on
  expect(atHome()).toBe(true);
  expect(fish.map(where)).toEqual(before);
});
it('keeps them at home for a minute after that, and after undoing it', () => {
  const before = garden.layout;
  brush(-6.5, -7.5, 1, 1);
  expect(swimAMinute()).toEqual({ away: 0, ashore: 0 });
  setLayout(before);
  expect(basins()).toHaveLength(2);
  expect(atHome()).toBe(true);
  expect(swimAMinute()).toEqual({ away: 0, ashore: 0 });
});
it('moves a fish at once when its pond is filled, all of it', () => {
  const small = basinAt(5.2, -6.2),
    lost = fish.filter((f) => f.home === small),
    others = fish.filter((f) => f.home !== small),
    before = others.map(where);
  expect(lost.length).toBeGreaterThan(0);
  brush(5.2, -6.2, 1.5, 0);
  expect(basins()).toHaveLength(1);
  expect(atHome()).toBe(true);
  expect(lost.every(bodyInWater)).toBe(true);
  for (const f of lost) expect(basinAt(f.goal[0], f.goal[1])).toBe(f.home);
  expect(others.map(where)).toEqual(before);
  expect(swimAMinute()).toEqual({ away: 0, ashore: 0 });
});
it('finds room for the whole of a grown koi in the smallest pond', () => {
  pets.forEach((p) => (p.meals = 100));
  setFish(0);
  setFish(5);
  setLayout(ponds([5, 0, 0.6]));
  expect(basins()).toHaveLength(1);
  expect(fish.every(bodyInWater)).toBe(true);
});
it('swims to another place when the one it was heading for is land now, or in another pond', () => {
  const f = fish.find((q) => q.home === basinAt(0, -3))!;
  Object.assign(f, { x: -1.5, z: -3.3, goal: [1.5, -2.6] });
  brush(0, -3, 0.5, 0); // an island, still one pond
  expect(f.goal).toEqual([1.5, -2.6]);
  f.goal = [0.6, -3];
  brush(0, -3, 0.7, 0);
  expect(basinAt(...(f.goal as [number, number]))).toBe(f.home);
  expect([f.x, f.z]).toEqual([-1.5, -3.3]);
});
it('takes fry along with their mother', () => {
  pets.forEach((p) => (p.meals = 100));
  syncFry();
  const small = basinAt(5.2, -6.2),
    mothers = fish.filter((f) => f.id != null && f.home === small);
  expect(mothers.length).toBeGreaterThan(0);
  expect(pond.fry.length).toBeGreaterThan(0);
  brush(5.2, -6.2, 1.5, 0);
  for (const f of pond.fry) {
    const m = fish.find((q) => q.id === f.mom)!;
    expect(f.home).toBe(m.home);
    expect(basinAt(f.x, f.z)).toBe(f.home);
    if (mothers.includes(m)) expect(Math.hypot(f.x - m.x, f.z - m.z)).toBeLessThan(m.L);
    expect(bodyInWater(f)).toBe(true);
  }
});
it('spreads the fish by pond size, and loses none', () => {
  pets.forEach((p, i) => (p.meals = i * 3));
  const before = structuredClone(pets),
    all = [...fish];
  brush(-6, -6, 1.7, 1);
  const fresh = basinAt(-6, -6),
    stood = new Map(fish.map((f) => [f, where(f)]));
  expect(count(fresh)).toBe(0);
  settleFish(true);
  const crowds = basins().map((b) => ({ n: count(b.id), area: b.area }));
  expect(crowds.reduce((n, c) => n + c.n, 0)).toBe(20);
  for (const c of crowds) {
    expect(c.n).toBeGreaterThan(0);
    // One fish fewer would make this the emptiest pond.
    for (const o of crowds) expect((c.n - 1) / c.area).toBeLessThanOrEqual((o.n / o.area) * 1.0001);
  }
  expect(atHome()).toBe(true);
  const moved = fish.filter((f) => String(where(f)) !== String(stood.get(f)));
  expect(moved.every((f) => f.home === fresh)).toBe(true);
  expect(moved).toHaveLength(count(fresh));
  expect(fish).toEqual(all);
  expect(pets).toEqual(before);
  const settled = fish.map(where);
  settleFish(true);
  expect(fish.map(where)).toEqual(settled);
});
it('sweeps food, boats and wishes off new land', () => {
  const boat = (x: number, z: number) => ({ x, z, vx: 0, vz: 0, yaw: 0, age: 1, color: 0 }),
    food = (x: number, z: number) => ({ x, z, h: 0, v: 0, t: 22 }),
    wish = (x: number, z: number) => ({ t: '', slot: 0, x, z, yaw: 0, spin: 0, life: 99, k: 1, vx: 0, show: 0 });
  boats.push(boat(5.2, -6.2), boat(0, -3), boat(5.3, -6));
  wishes.push(wish(5.2, -6.2), wish(0, -3));
  pond.pellets.push(food(0, -3), food(5.2, -6.2), food(1, -3));
  brush(5.2, -6.2, 1.5, 0);
  expect(boats.map((b) => b.x)).toEqual([0]);
  expect(wishes.map((w) => w.x)).toEqual([0]);
  expect(pond.pellets.map((p) => p.x)).toEqual([0, 1]);
});
it('leaves a fish that touches the bank for a moment in its pond, whatever changes elsewhere', () => {
  const f = fish.find((q) => q.home === basinAt(5.2, -6.2))!;
  // Its head just over the bank, its body in the water behind.
  let x = 5.2;
  while (shoreDist(x, -6.2) > -0.03) x += 0.005;
  Object.assign(f, { x, z: -6.2, a: 0, sx: f.sx.map((_, j) => x - (j * f.L) / 21), sz: f.sz.map(() => -6.2) });
  expect(basinAt(f.x, f.z)).toBe(0);
  const before = where(f);
  put('bush', 4, 4);
  expect(where(f)).toEqual(before);
  brush(-6.5, -5, 1, 1);
  expect(where(f)).toEqual(before);
  expect(f.home).toBe(basinAt(5.2, -6.2));
});
it.each([
  ['', 0],
  [', also for food at its edge', 300],
])('steers fish around a rock%s', (_, every) => {
  // The middle of the big pond.
  const [x, z] = put('rockBig', 31, 23);
  expect(clearance(x, z)).toBeCloseTo(-0.3);
  expect(swimDist(x + 0.5, z)).toBeCloseTo(0.2);
  let nearest = Infinity,
    passed = 0;
  for (let i = 0; i < 5 * 60 * 30; i++) {
    if (every && i % every === 0)
      pond.pellets = [0, 1, 2, 3, 4, 5].map((k) => ({
        x: x + Math.cos(i + k) * 0.36,
        z: z + Math.sin(i + k) * 0.36,
        h: 0,
        v: 0,
        t: 22,
      }));
    for (const f of fish) {
      stepFish(f, 1 / 30);
      const d = Math.hypot(f.x - x, f.z - z);
      nearest = Math.min(nearest, d);
      if (d < 0.7) passed++;
    }
    drops.length = 0;
  }
  expect(nearest).toBeGreaterThan(0.3);
  expect(passed).toBeGreaterThan(0);
});
it('moves a fish out from under a new rock, and leaves the rest', () => {
  const f = fish.find((q) => q.home === basinAt(0, -3))!,
    [x, z] = [0.125, -2.875];
  Object.assign(f, { x, z, goal: [x, z] });
  const others = fish.filter((q) => Math.hypot(q.x - x, q.z - z) > 0.3),
    before = others.map(where);
  put('rockBig', 31, 23);
  expect(Math.hypot(f.x - x, f.z - z)).toBeGreaterThan(0.3);
  expect(f.sx.every((sx, j) => swimDist(sx, f.sz[j]) > 0)).toBe(true);
  expect(basinAt(f.goal[0], f.goal[1])).toBe(f.home);
  expect(others.map(where)).toEqual(before);
});
it('finds open water between rocks, even where they fill a pond', () => {
  setLayout(ponds([5, 0, 0.6], [-4, -3, 1.5]));
  const small = basinAt(5, 0),
    big = basinAt(-4, -3);
  put('rockBig', 50, 34); // in the middle of the small pond
  for (let i = 0; i < 100; i++) {
    const [x, z] = randomSpot(small);
    expect(swimDist(x, z)).toBeGreaterThan(0.03);
    expect(basinAt(x, z)).toBe(small);
  }
  // Nobody is sent to a pond so full while another has room.
  settleFish(true);
  expect(count(big)).toBe(20);
});
it('turns the posts of a gate with it', () => {
  const [x, z] = put('torii', 31, 23, 1);
  expect(clearance(x, z + 0.16)).toBeCloseTo(-0.035);
  expect(clearance(x, z - 0.16)).toBeCloseTo(-0.035);
  expect(clearance(x + 0.16, z)).toBeGreaterThan(0.1);
});
it('finds the middle of the largest pond', () => {
  setLayout(ponds([5, -6, 0.8], [-4, -3, 1.5]));
  const { x, z, r } = stage();
  expect(Math.hypot(x + 4, z + 3)).toBeLessThan(0.15);
  expect(r).toBeCloseTo(shoreDist(x, z));
  expect(r).toBeGreaterThan(1.35);
});
it('tells of a change when everything agrees, and whether the water changed', () => {
  const heard: unknown[] = [];
  const off = on('gardenChanged', (water) => {
    heard.push([water, garden.layout.items.length, shoreDist(-6.5, -7.5) > 0, garden.cells[6 * 64 + 6], atHome()]);
  });
  brush(-6.5, -7.5, 1, 1);
  put('bush', 40, 40);
  off();
  expect(heard).toEqual([
    [true, 0, true, 1, true],
    [false, 1, true, 1, true],
  ]);
});
it('has the same ground after a change as when built fresh', async () => {
  const mesh = plotScene().ground,
    start = garden.layout,
    old = mesh.d.slice(),
    // Copies of the modules that have never seen another garden.
    fresh = async () => {
      vi.resetModules();
      const plot = await import('@/domain/garden/plot'),
        scene = await import('@/scenes/plot');
      plot.openPlot(garden.layout);
      return scene.plotScene().ground.d;
    };
  const differing = (a: Float32Array, b: Float32Array) => a.reduce((n, v, i) => n + +!Object.is(v, b[i]), 0);
  brush(-6.5, -7.5, 1, 1);
  brush(1, -2.5, 0.5, 0);
  reshapeGround();
  expect(plotScene().ground.d).toBe(mesh.d);
  expect(mesh.n * 14).toBe(mesh.d.length);
  expect(differing(mesh.d, old)).toBeGreaterThan(1000);
  expect(differing(mesh.d, await fresh())).toBe(0);
  setLayout(start);
  reshapeGround();
  expect(differing(mesh.d, old)).toBe(0);
});
it('leaves the classic pond without obstacles or basins', () => {
  closePlot();
  const before = clearance(0.125, -2.875),
    fishRoom = swimDist(0.125, -2.875);
  openPlot();
  put('rockBig', 31, 23);
  closePlot();
  expect(basins()).toEqual([]);
  expect(basinAt(0, -3)).toBe(0);
  expect(clearance(0.125, -2.875)).toBe(before);
  expect(swimDist(0.125, -2.875)).toBe(fishRoom);
});
it('soon finds a place in a large pond that rocks have filled, and forgets it when they are gone', () => {
  setLayout(ponds([0, -3, 3]));
  const { water } = garden.layout,
    pondId = basinAt(0, -3),
    items: Item[] = [];
  for (let x = 1; x < 62; x += 3)
    for (let z = 1; z < 46; z += 3) {
      const rock: Item = { id: 'rockBig', x, z, turn: 0 };
      if (Math.hypot(...itemCentre(rock).map((v, i) => v + [0, 3][i])) < 3.1) items.push(rock);
    }
  setLayout({ water, items });
  const start = performance.now();
  for (let i = 0; i < 1000; i++) randomSpot(pondId);
  // Takes a few milliseconds. Looking through the whole pond each time takes many seconds.
  expect(performance.now() - start).toBeLessThan(1000);
  const [x, z] = randomSpot(pondId);
  expect(swimDist(x, z)).toBeGreaterThan(0.03);
  setLayout({ water, items: [] });
  expect(new Set(Array.from({ length: 20 }, () => String(randomSpot(pondId)))).size).toBeGreaterThan(10);
});
