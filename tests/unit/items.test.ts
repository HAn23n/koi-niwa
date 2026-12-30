import { afterEach, expect, it } from 'vitest';
import { followOrbit, updateRect, viewport } from '@/domain/camera';
import { BRIDGE_Y, CATALOG, type ItemId } from '@/domain/garden/catalog';
import { CELL } from '@/domain/garden/cells';
import { type Item, itemCentre, itemY } from '@/domain/garden/layout';
import { closePlot, garden, openPlot } from '@/domain/garden/plot';
import { whyNot } from '@/domain/garden/rules';
import { settings } from '@/domain/settings';
import { type Program, openContext } from '@/engine/gpu';
import { type LeafBatch, STRIDE } from '@/engine/mesh';
import { drawShadowCasters, endScene, gardenSlices } from '@/engine/scene';
import { leafProgram } from '@/engine/shaders/leaves';
import { solidProgram } from '@/engine/shaders/solid';
import { itemModel, itemWeight } from '@/scenes/items';
import { normalize } from '@/shared/math';

/** Every kind that has been modelled. */
const built: ItemId[] = [
  'bush',
  'stoneLantern',
  'lowLantern',
  'postLantern',
  'paperLantern',
  'mushrooms',
  'umbrella',
  'bench',
  'basin',
  'snowman',
  'bridge',
  'bridgeLong',
  'torii',
  'flatRock',
];
const bushes = built.filter((id) => CATALOG[id].category === 'bushes');

afterEach(() => {
  closePlot();
  settings.theme = 'garden';
});

/** The outermost points of every leaf: its foot, its tip and both sides. */
function leafPoints({ d, n }: LeafBatch) {
  return Array.from({ length: n }, (_, i) => {
    const [x, y, z, size, ax, ay, az, width, nx, ny, nz] = d.subarray(i * 16, i * 16 + 16),
      A = normalize([ax, ay, az]),
      N = normalize([nx, ny, nz]),
      B = normalize([N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]]),
      at = (along: number, side: number) =>
        [x, y, z].map((v, j) => v + A[j] * along * size + (B[j] * side * width * size) / 2);
    return [at(0, 0), at(1, 0), at(0.4, 1), at(0.4, -1)];
  }).flat();
}

function points(id: ItemId) {
  const { solid, leaves, petals } = itemModel(id);
  return [
    ...Array.from({ length: solid?.n ?? 0 }, (_, i) => [...solid!.d.subarray(i * STRIDE, i * STRIDE + 3)]),
    ...[leaves, petals].flatMap((b) => (b ? leafPoints(b) : [])),
  ];
}

/** Height of the highest triangle of a model over a point, or -Infinity. */
function heightAt(id: ItemId, x: number, z: number) {
  const { d, idx } = itemModel(id).solid!;
  let best = -Infinity;
  for (let i = 0; i < idx!.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => d.subarray(idx![i + k] * STRIDE)),
      area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]),
      v = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / area,
      w = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / area;
    if (Math.abs(area) > 1e-9 && v >= 0 && w >= 0 && v + w <= 1)
      best = Math.max(best, a[1] + v * (b[1] - a[1]) + w * (c[1] - a[1]));
  }
  return best;
}

it.each(built)('%s fits its cells and stands on the ground', (id) => {
  const { size, surface, height } = CATALOG[id],
    at = points(id),
    far = (axis: number) => Math.max(...at.map((p) => Math.abs(p[axis]))),
    lowest = Math.min(...at.map((p) => p[1]));
  expect(far(0)).toBeLessThanOrEqual((size[0] * CELL) / 2 + 0.12);
  expect(far(2)).toBeLessThanOrEqual((size[1] * CELL) / 2 + 0.12);
  expect(Math.max(...at.map((p) => p[1]))).toBeLessThanOrEqual(height);
  // What may stand in water, a bridge too, reaches below its surface.
  if (surface === 'land') expect(lowest).toBeGreaterThanOrEqual(-0.1001);
  expect(lowest).toBeLessThanOrEqual(surface === 'land' ? 0.02 : -0.1);
});

it.each(built)('%s weighs what the catalogue says', (id) => {
  expect(itemWeight(id)).toBeGreaterThan(0);
  expect(CATALOG[id].weight).toBe(itemWeight(id));
});

it.each(bushes)('%s stays full on every side when thinned', (id) => {
  const { d, n } = itemModel(id).leaves!,
    few = Math.floor(n / 4),
    quarters = [0, 0, 0, 0];
  for (let i = 0; i < few; i++) quarters[(d[i * 16] > 0 ? 1 : 0) + (d[i * 16 + 2] > 0 ? 2 : 0)]++;
  for (const count of quarters) {
    expect(count / few).toBeGreaterThanOrEqual(0.15);
    expect(count / few).toBeLessThanOrEqual(0.35);
  }
});

it('a lantern on a bridge stands on its planks', () => {
  for (const id of ['bridge', 'bridgeLong'] as const) {
    // Across the stream between the two ponds of the starter garden.
    const bridge: Item = { id, x: 42, z: 10, turn: 0 };
    openPlot({ ...garden.layout, items: [] });
    expect(whyNot(garden.layout, bridge)).toBeNull();
    openPlot({ ...garden.layout, items: [bridge] });
    for (const end of [0, CATALOG[id].size[1] - 1])
      for (const side of [0, 1, 2]) {
        const lantern: Item = { id: 'paperLantern', x: bridge.x + side, z: bridge.z + end, turn: 0 };
        expect(whyNot(garden.layout, lantern)).toBeNull();
        expect(itemY(garden.layout, lantern)).toBe(BRIDGE_Y);
      }
    // Level from one end to the other, with nothing in the way: the middle of every plank, across the whole width.
    const d = CATALOG[id].size[1] * CELL,
      planks = d * 7;
    for (let i = 0; i < planks; i++)
      for (const x of [-0.33, -0.1, 0.1, 0.33])
        expect(Math.abs(heightAt(id, x, ((i + 0.5) / planks - 0.5) * d) - BRIDGE_Y)).toBeLessThanOrEqual(0.005);
  }
});

it('shows the snowman in winter only', () => {
  const slices = () => {
    updateRect();
    return gardenSlices(0).length;
  };
  openPlot({ ...garden.layout, items: [] });
  Object.assign(viewport, { w: 960, h: 540 });
  followOrbit();
  const none = slices();
  openPlot({ ...garden.layout, items: [{ id: 'snowman', x: 32, z: 8, turn: 0 }] });
  expect(slices()).toBe(none);
  settings.theme = 'winter';
  expect(slices()).toBe(none + 1);
});

it('draws nothing of the classic garden moved', () => {
  // A graphics card that only remembers where each program was told to put things.
  const placed = new Map<unknown, Record<string, number[]>>(),
    drawn: { at: number[]; turn: number[] }[] = [];
  let current: Record<string, number[]> = {};
  const note = (name: string, ...v: number[]) => (current[name] = v),
    draw = () => drawn.push({ at: current.uAt, turn: current.uTurn }),
    calls: Record<string, unknown> = {
      useProgram(p: unknown) {
        if (!placed.has(p)) placed.set(p, {});
        current = placed.get(p)!;
      },
      uniform2f: note,
      uniform3f: note,
      drawElements: draw,
      drawElementsInstanced: draw,
    },
    fake = new Proxy({}, { get: (_, name: string) => calls[name] ?? (() => 1) });
  openContext({ getContext: () => fake } as never);
  for (const p of [solidProgram, leafProgram])
    Object.assign(p, { p, u: new Proxy({}, { get: (_, name) => name }) } as unknown as Program);

  const items: Item[] = [
    { id: 'bush', x: 26, z: 8, turn: 1 },
    { id: 'stoneLantern', x: 32, z: 8, turn: 2 },
  ];
  openPlot({ ...garden.layout, items: [] });
  for (const item of items) expect(whyNot(garden.layout, item)).toBeNull();
  openPlot({ ...garden.layout, items });
  Object.assign(viewport, { w: 960, h: 540 });
  followOrbit();
  updateRect();

  const still = { at: [0, 0, 0], turn: [1, 0] },
    where = ({ x, z }: Item) => itemCentre(items.find((i) => i.x === x && i.z === z)!),
    atRest = () => {
      for (const uniforms of placed.values()) expect([uniforms.uAt, uniforms.uTurn]).toEqual([still.at, still.turn]);
    };
  for (const slice of gardenSlices(0)) {
    slice.draw();
    atRest();
  }
  endScene();
  // The ground, both solids, then the leaves of the bush.
  const [bx, bz] = where(items[0]),
    [lx, lz] = where(items[1]),
    bush = { at: [bx, expect.any(Number), bz], turn: [0, 1] },
    lantern = { at: [lx, expect.any(Number), lz], turn: [-1, 0] };
  expect(drawn).toEqual([still, bush, lantern, bush]);

  drawn.length = 0;
  drawShadowCasters();
  atRest();
  expect(drawn).toEqual([still, bush, lantern, bush]);

  closePlot();
  drawn.length = 0;
  for (const slice of gardenSlices(0)) slice.draw();
  endScene();
  drawShadowCasters();
  expect(drawn.length).toBeGreaterThan(20);
  for (const one of drawn) expect(one).toEqual(still);
});
