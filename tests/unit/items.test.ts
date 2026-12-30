import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { followOrbit, updateRect, viewport } from '@/domain/camera';
import { CATALOG, type ItemId } from '@/domain/garden/catalog';
import { CELL } from '@/domain/garden/cells';
import { aim, choose, edit, lift, select, startEdit, stopEdit } from '@/domain/garden/editor';
import { type Item, itemCentre } from '@/domain/garden/layout';
import { closePlot, garden, openPlot } from '@/domain/garden/plot';
import { whyNot } from '@/domain/garden/rules';
import { type Program, openContext } from '@/engine/gpu';
import { type LeafBatch, STRIDE } from '@/engine/mesh';
import { drawMovingScenery, drawShadowCasters, endScene, gardenSlices } from '@/engine/scene';
import { leafProgram } from '@/engine/shaders/leaves';
import { solidProgram } from '@/engine/shaders/solid';
import { itemModel, itemWeight } from '@/scenes/items';
import { normalize } from '@/shared/math';

/** Every kind that has been modelled. */
const built: ItemId[] = ['bush', 'stoneLantern'];
const bushes = built.filter((id) => CATALOG[id].category === 'bushes');

afterEach(closePlot);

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

/** A graphics card that only remembers where each program was told to put things, and what it drew there. */
function pretendCard() {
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
  return { placed, drawn };
}

it('draws nothing of the classic garden moved', () => {
  const { placed, drawn } = pretendCard();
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

describe('while the player builds', () => {
  const bush: Item = { id: 'bush', x: 26, z: 8, turn: 1 },
    where = ({ x, z }: { x: number; z: number }) => itemCentre({ ...bush, x, z });
  let drawn: ReturnType<typeof pretendCard>['drawn'];
  /** Where a pass puts what is not at rest. */
  const moved = (draw: () => void) => {
    drawn.length = 0;
    draw();
    endScene();
    return drawn.filter(({ turn, at }) => turn[0] !== 1 || at.some(Boolean)).map(({ at }) => [at[0], at[2]]);
  };
  const layer = () => moved(() => gardenSlices(0).forEach((s) => s.draw())),
    shadows = () => moved(drawShadowCasters),
    moving = () => moved(() => drawMovingScenery(0));

  beforeEach(() => {
    ({ drawn } = pretendCard());
    openPlot({ ...garden.layout, items: [] });
    openPlot({ ...garden.layout, items: [bush] });
    Object.assign(viewport, { w: 960, h: 540 });
    followOrbit();
    updateRect();
    startEdit();
  });
  afterEach(stopEdit);

  it('draws a lifted item in the hand, and neither where it was nor in the shadows', () => {
    const [x, z] = where(bush),
      home = [where(bush), where(bush)];
    expect([layer(), shadows(), moving()]).toEqual([home, home, []]);
    select({ from: [x, 5, z], way: [0, -1, 0] });
    lift();
    // After a nudge there and back it is a copy.
    edit.lifted = { ...bush };
    aim(...where({ x: 20, z: 8 }));
    const there = where({ x: 20, z: 8 });
    expect([layer(), shadows(), moving()]).toEqual([[], [], [there, there]]);
  });

  it('draws what is in the hand where it does not fit, too', () => {
    choose('bush');
    aim(...where({ x: 32, z: 24 }));
    expect(edit.problem).toBe('needsLand');
    expect(moving()).toHaveLength(2);
    stopEdit();
    expect(moving()).toEqual([]);
  });

  it('shows a snowman outside winter only while building', () => {
    const snowman = itemModel('snowman'),
      before = { ...snowman };
    snowman.solid = itemModel('bush').solid;
    openPlot({ ...garden.layout, items: [{ ...bush, id: 'snowman' }] });
    expect([layer(), shadows()]).toEqual([[where(bush)], [where(bush)]]);
    stopEdit();
    expect([layer(), shadows()]).toEqual([[], []]);
    Object.assign(snowman, before);
  });
});
