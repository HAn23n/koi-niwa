import { afterEach, describe, expect, it, vi } from 'vitest';
import { boats, releaseBoat, stepBoats } from '@/domain/boats';
import { breath, breathStart, breathStop, breathU } from '@/domain/breath';
import { cam } from '@/domain/camera';
import { on } from '@/domain/events';
import { launchFireworks, shells, stepFireworks } from '@/domain/fireworks';
import { emptyCells, paint } from '@/domain/garden/cells';
import { type Item, type Layout, encodeCells } from '@/domain/garden/layout';
import { orbit, resetOrbit } from '@/domain/garden/orbit';
import { closePlot, openPlot, setLayout } from '@/domain/garden/plot';
import { clearance, floatLamps, openWater, shoreDist, stage } from '@/domain/pond';
import { DEFAULTS, settings } from '@/domain/settings';
import { light, resetSky, stepSky } from '@/domain/sky';
import { sendWish, stepWish, wishes } from '@/domain/wishes';

function seeded(seed = 4711) {
  return vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
}
const round = (n: number) => Math.round(n * 1e4) / 1e4;

// Must stay the first test: boats and fireworks count what they have made.
it('keeps every classic position', () => {
  const random = seeded();
  releaseBoat();
  releaseBoat();
  for (const t of ['a', 'b', 'c']) sendWish(t, 0);
  launchFireworks();
  const got = {
    started: [...boats, ...wishes, ...shells].map((o) => [round(o.x), round(o.z)]),
    lamps: floatLamps().map((p) => p.map(round)),
  } as Record<string, unknown>;
  for (let i = 0; i < 200; i++) {
    stepBoats(0.05);
    stepWish(0.05);
  }
  got.later = [...boats, ...wishes].map((o) => [round(o.x), round(o.z), round(o.yaw)]);
  breath.r = 0.5;
  got.ring = (['pond', 'low'] as const).map((mode) => ((cam.mode = mode), breathU().slice(0, 3)));
  got.random = random.mock.calls.length;
  expect(got).toEqual({
    started: [
      [-0.73, -2.2564],
      [-0.4434, -2.2564],
      [-0.7731, -2.12],
      [-0.5048, -2.12],
      [0.1022, -2.12],
      [-1.2142, -4.4503],
      [0.4927, -4.3272],
      [-0.9437, -4.1024],
      [0.0543, -4.1217],
      [-0.6836, -4.2615],
    ],
    lamps: [
      [-1.1194, -2.6567],
      [-0.0644, -3.4388],
      [-0.3101, -2.2432],
    ],
    later: [
      [-0.5466, -2.6705, -1.289],
      [-0.2797, -2.5594, -1.019],
      [-1.3231, -2.2918, 0.0328],
      [-0.8592, -2.2598, 0.3279],
      [-0.4817, -2.0861, -0.227],
    ],
    ring: [
      [-0.3, -2.72, 0.5],
      [-0.42, -3.05, 0.5],
    ],
    random: 253,
  });
});

describe('on the plot', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    closePlot();
    breathStop();
    resetOrbit();
    boats.length = wishes.length = shells.length = 0;
    cam.yaw = 0;
    Object.assign(settings, DEFAULTS);
  });

  function pondAt(x: number, z: number, r: number, items: Item[] = []): Layout {
    const cells = emptyCells();
    paint(cells, x, z, r, 1);
    return { water: encodeCells(cells), items };
  }
  /** Stands at the middle of a pond dug at (0, -3). */
  const rock: Item = { id: 'rockSmall', x: 31, z: 23, turn: 0 };
  const ponds: [string, Layout | undefined][] = [
    ['the starter ponds', undefined],
    ['a small pond', pondAt(0, -3, 0.6)],
    ['a pond in a corner', pondAt(-7, -8, 1)],
    ['a pond with a rock in the middle', pondAt(0, -3, 1, [rock])],
  ];
  function setEverythingAfloat() {
    settings.floatN = 8;
    for (let i = 0; i < 5; i++) releaseBoat();
    for (let i = 0; i < 6; i++) sendWish('a', 0);
  }

  it.each(ponds)('puts boats, wishes, lamps and the ring on the water in %s', (_, layout) => {
    seeded();
    openPlot(layout);
    setEverythingAfloat();
    breath.r = 0.73;
    const [x, z, r] = breathU();
    expect([boats.length, wishes.length]).toEqual([5, 6]);
    expect(floatLamps().length).toBeGreaterThan(0);
    // Each drifts about its place, and two must not pass through each other.
    for (const [i, a] of floatLamps().entries())
      for (const b of floatLamps().slice(i + 1)) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(0.32);
    for (const [px, pz] of [...boats, ...wishes].map((o) => [o.x, o.z]).concat(floatLamps(), [[x, z]])) {
      expect(shoreDist(px, pz)).toBeGreaterThan(0);
      expect(clearance(px, pz)).toBeGreaterThan(0);
    }
    expect(r).toBeLessThanOrEqual(clearance(x, z) + 1e-9);
  });

  it('uses the stage while no rock stands there, and places all the lamps in a large pond', () => {
    openPlot(pondAt(0, -3, 2));
    settings.floatN = 8;
    expect(openWater()).toEqual(stage());
    expect(floatLamps()).toHaveLength(8);
    breath.r = 0.5;
    expect(breathU().slice(0, 3)).toEqual([stage().x, stage().z, 0.5]);
  });

  it.each(ponds)('lets a boat go in %s without touching the bank at once', (_, layout) => {
    seeded();
    openPlot(layout);
    for (let i = 0; i < 40; i++) {
      releaseBoat();
      const b = boats[boats.length - 1];
      expect(clearance(b.x, b.z)).toBeGreaterThan(0.1);
    }
  });

  it.each(ponds)('never lets anything run aground in %s', (_, layout) => {
    seeded();
    openPlot(layout);
    settings.wind = 2;
    setEverythingAfloat();
    let least = Infinity;
    for (let i = 0; i < 260 * 30; i++) {
      stepBoats(1 / 30);
      stepWish(1 / 30);
      for (const o of [...boats, ...wishes]) least = Math.min(least, clearance(o.x, o.z));
    }
    // Lamps drift in a small round about their places: see lamps.ts.
    for (const [x, z] of floatLamps())
      for (let a = 0; a < 6.3; a += 0.3)
        least = Math.min(least, clearance(x + Math.sin(a) * 0.1, z + Math.cos(a) * 0.07));
    expect(least).toBeGreaterThan(0);
  });

  it('moves lamps and the ring when only a rock is put down', () => {
    openPlot(pondAt(0, -3, 1.2));
    const before = [openWater(), floatLamps()];
    setLayout(pondAt(0, -3, 1.2, [rock]));
    expect(openWater()).not.toEqual(before[0]);
    expect(floatLamps()).not.toEqual(before[1]);
    for (const [x, z] of floatLamps()) expect(clearance(x, z)).toBeGreaterThan(0.2);
  });

  it('floats nothing where rocks have taken all the water', () => {
    const rocks: Item[] = [];
    for (let x = 27; x < 36; x += 2) for (let z = 19; z < 28; z += 2) rocks.push({ ...rock, x, z });
    openPlot(pondAt(0, -3, 0.6, rocks));
    setEverythingAfloat();
    expect([boats.length, wishes.length, floatLamps().length]).toEqual([0, 0, 0]);
  });

  it('sends a boat off away from the player, wherever they look from', () => {
    seeded();
    openPlot(pondAt(0, -3, 2));
    cam.yaw = Math.PI / 2; // The player stands towards +x.
    releaseBoat();
    const [b] = boats,
      s = stage();
    expect(b.x - s.x).toBeCloseTo(0.6 * s.r, 1);
    expect(b.vx).toBeLessThan(-0.05);
    expect(Math.cos(b.yaw)).toBeLessThan(0);
  });

  it('bursts fireworks beyond the middle of the view, and pans them as seen', () => {
    seeded();
    openPlot();
    Object.assign(orbit, { x: 2, z: -4 });
    cam.yaw = Math.PI / 2;
    cam.p = [8, 5, -4];
    launchFireworks();
    for (const s of shells) {
      expect(Math.abs(s.x - 0.6)).toBeLessThanOrEqual(0.2);
      expect(Math.abs(s.z - -4)).toBeLessThanOrEqual(1.3);
    }
    const heard: number[] = [],
      off = on('boom', (x) => heard.push(x)),
      right = shells.map((s) => -(s.z - -4));
    for (let i = 0; i < 200; i++) stepFireworks(0.05);
    off();
    expect(heard.map(round)).toEqual(right.map(round));
  });

  it('turns the view to the breathing ring', () => {
    openPlot(pondAt(-6, -7, 1));
    breathStart();
    expect([orbit.x, orbit.z]).toEqual([stage().x, stage().z]);
  });

  it('lights its lanterns at night whatever is switched off', () => {
    openPlot();
    Object.assign(settings, { time: 'night', lamps: false, floatLamps: false });
    resetSky();
    stepSky(1);
    expect(light.lampK).toBeGreaterThan(0.5);
  });
});
