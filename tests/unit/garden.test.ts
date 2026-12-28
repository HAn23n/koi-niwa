import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetBirdPair } from '@/domain/animals/birdPair';
import { ducks, ducksOut, duckGuest, duckTrip, stepDucks } from '@/domain/animals/ducks';
import { owl, owlGuest, owlOut, owlPose, resetOwl, stepOwl } from '@/domain/animals/owl';
import { RABBIT_SPOT, rabbit, rabbitGuest, rabbitPose, resetRabbit, stepRabbit } from '@/domain/animals/rabbit';
import { resetSquirrel, squirrel, squirrelGuest, stepSquirrel } from '@/domain/animals/squirrel';
import { resetVisits, stepVisits } from '@/domain/animals/visits';
import { birdPair } from '@/domain/animals/birdPair';
import { boats, MAX_BOATS, pushBoat, releaseBoat, stepBoats } from '@/domain/boats';
import { launchFireworks, shells, stepFireworks } from '@/domain/fireworks';
import { moonPhase } from '@/domain/moon';
import { onDeck, shoreDist } from '@/domain/pond';
import { DEFAULTS, settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { toPix } from '@/shared/projection';
import { props } from '@/scenes/props';
import { buildVisitors, visitorMeshes, visitorShapes } from '@/scenes/actors/visitors';

// There is no graphics card here: build the standing shapes and throw them away.
vi.mock('@/engine/mesh', async (original) => ({
  ...(await original<typeof import('@/engine/mesh')>()),
  upload: () => {},
  staticMesh: (room: number, build: (g: { d: Float32Array; n: number }, idx: number[]) => void) => {
    const g = { d: new Float32Array(room * 14), n: 0 };
    build(g, []);
    if (g.n > room) throw new Error('A mesh needs room for ' + g.n + ' vertices, not ' + room);
    return {};
  },
}));

// Those that start switched off are tested too.
beforeEach(() => void Object.assign(settings, { ducks: true, torii: true }));
afterEach(() => {
  Object.assign(settings, DEFAULTS);
  Object.assign(world, { raining: false, time: 0 });
  light.night = 0;
});

const run = (seconds: number, step: (dt: number) => void, each: () => void = () => {}) => {
  for (let t = 0; t < seconds; t += 1 / 30) {
    world.time += 1 / 30;
    step(1 / 30);
    each();
  }
};

describe('the duck family', () => {
  it('swims in, paddles around and leaves, always on the water', () => {
    let nearest = Infinity;
    for (let visit = 0; visit < 12; visit++) {
      duckGuest.visit();
      // In sight nobody may pop up or vanish.
      expect(ducks.every((d) => toPix(d.x, 0, d.z)[0] < -80)).toBe(true);
      const seen = new Set<string>();
      run(240, stepDucks, () => {
        seen.add(duckTrip.st);
        nearest = Math.min(nearest, ...ducks.map((d) => shoreDist(d.x, d.z)));
      });
      expect([...seen]).toEqual(['in', 'swim', 'home', 'out', 'gone']);
    }
    expect(nearest).toBeGreaterThan(0);
  });
});

describe('the rabbit and the squirrel', () => {
  it('take turns by day, with quiet in between, and leave the night to the owl', () => {
    resetRabbit();
    resetSquirrel();
    resetOwl();
    resetVisits();
    duckTrip.st = 'gone';
    // The kingfishers leave the branch free.
    Object.assign(birdPair, { st: 'sit', at: 'bridge' });
    const step = (dt: number) => {
        stepVisits(dt);
        stepRabbit(dt);
        stepSquirrel(dt);
        stepDucks(dt);
        stepOwl(dt);
      },
      here = () =>
        [
          rabbitGuest.here() && 'rabbit',
          squirrelGuest.here() && 'squirrel',
          ducksOut() && 'ducks',
          owlOut() && 'owl',
        ].filter(Boolean);
    let most = 0,
      quiet = 0;
    const seen = new Set<unknown>();
    run(1800, step, () => {
      const now = here();
      most = Math.max(most, now.length);
      if (!now.length) quiet++;
      now.forEach((g) => seen.add(g));
    });
    expect(most).toBe(1);
    expect(quiet / 30).toBeGreaterThan(200);
    expect([...seen].sort()).toEqual(['ducks', 'rabbit', 'squirrel']);
    light.night = 1;
    run(120, step);
    seen.clear();
    run(600, step, () => here().forEach((g) => seen.add(g)));
    expect([...seen]).toEqual(['owl']);
  });
  it('one that is switched on comes at once', () => {
    resetRabbit();
    resetVisits();
    settings.rabbit = false;
    stepVisits(1 / 30);
    settings.rabbit = true;
    stepVisits(1 / 30);
    expect(rabbit.st).toBe('in');
  });
  it('the rabbit comes out of the bushes and moves without jumps', () => {
    resetRabbit();
    rabbitGuest.visit();
    let last = rabbitPose().p,
      furthest = 0;
    // It starts on land, off the bridge.
    expect(onDeck(last[0], last[2])).toBe(false);
    expect(shoreDist(last[0], last[2])).toBeLessThan(0);
    run(60, stepRabbit, () => {
      if (rabbit.st === 'gone') return;
      const { p } = rabbitPose();
      furthest = Math.max(furthest, Math.hypot(...p.map((v, i) => v - last[i])));
      last = p;
    });
    expect(furthest).toBeLessThan(0.05);
    Object.assign(rabbit, { st: 'sit' });
    expect(rabbitPose().p).toEqual(RABBIT_SPOT);
  });
  it('the squirrel never shares the branch with the kingfishers for long', () => {
    resetBirdPair();
    resetSquirrel();
    Object.assign(birdPair, { st: 'sit', at: 'bridge' });
    squirrelGuest.visit();
    run(5, stepSquirrel);
    expect(squirrel.st).toBe('sit');
    Object.assign(birdPair, { st: 'fly', at: 'branch' });
    run(1, stepSquirrel);
    expect(squirrel.st).toBe('gone');
  });
});

describe('the night', () => {
  it('brings the owl only when it is dark and dry, first to the branch, and never for long', () => {
    resetOwl();
    expect(owlGuest.ready()).toBe(false);
    light.night = 1;
    expect(owlGuest.ready()).toBe(true);
    const seen: string[] = [];
    let sitting = 0,
      longest = 0;
    run(600, stepOwl, () => {
      if (owl.st === 'gone') owlGuest.visit();
      if (owl.st === 'sit' && owl.at !== seen.at(-1)) seen.push(owl.at!);
      sitting = owl.st === 'sit' ? sitting + 1 / 30 : 0;
      longest = Math.max(longest, sitting);
      expect(owlPose().p.every(Number.isFinite)).toBe(true);
    });
    expect(seen[0]).toBe('branch');
    expect(seen.length).toBeGreaterThan(3);
    expect(longest).toBeLessThan(30);
    world.raining = true;
    run(6, stepOwl);
    expect(owlOut()).toBe(false);
    expect(owlGuest.ready()).toBe(false);
  });
  it('lets fireworks burn out', () => {
    launchFireworks();
    expect(shells.length).toBe(5);
    run(12, stepFireworks);
    expect(shells.length).toBe(0);
  });
  it('knows the phases of the moon', () => {
    // Full moon on 25 January 2024, new moon on 9 February 2024.
    expect(moonPhase(new Date('2024-01-25T17:54:00Z'))).toBeCloseTo(0.5, 1);
    const fresh = moonPhase(new Date('2024-02-09T22:59:00Z'));
    expect(Math.min(fresh, 1 - fresh)).toBeLessThan(0.03);
  });
});

describe('paper boats', () => {
  it('floats at most five, which stay on the water and leave in time', () => {
    for (let i = 0; i < 9; i++) releaseBoat();
    expect(boats.length).toBe(MAX_BOATS);
    let nearest = Infinity;
    run(100, stepBoats, () => (nearest = Math.min(nearest, ...boats.map((b) => shoreDist(b.x, b.z)))));
    expect(nearest).toBeGreaterThan(0);
    run(40, stepBoats);
    expect(boats.length).toBe(0);
  });

  it('cannot be pushed ashore', () => {
    let nearest = Infinity;
    for (let way = 0; way < 12; way++) {
      boats.length = 0;
      releaseBoat();
      run(110, stepBoats, () => {
        const [b] = boats;
        if (Math.random() < 0.02)
          for (let i = 0; i < 4; i++) pushBoat(b, b.x + Math.cos(way * 0.52) * 0.05, b.z + Math.sin(way * 0.52) * 0.05);
        nearest = Math.min(nearest, shoreDist(b.x, b.z));
      });
    }
    boats.length = 0;
    expect(nearest).toBeGreaterThan(0);
  });
});

describe('the new shapes', () => {
  it('all fit their meshes at once, day and night', () => {
    visitorShapes();
    props();
    for (let i = 0; i < MAX_BOATS; i++) releaseBoat();
    Object.assign(rabbit, { st: 'sit' });
    Object.assign(squirrel, { st: 'sit', s: 1 });
    for (const st of ['sit', 'in'] as const) {
      Object.assign(owl, { st, at: 'branch', k: 0.5 });
      duckTrip.st = 'swim';
      buildVisitors();
      expect(visitorMeshes[1].n).toBeGreaterThan(5000);
      for (const m of visitorMeshes) expect(m.n * 14).toBeLessThanOrEqual(m.d.length);
    }
    boats.length = 0;
  });
});
