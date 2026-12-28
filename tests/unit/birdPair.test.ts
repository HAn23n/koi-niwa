import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bird } from '@/domain/animals/bird';
import { birdPair, resetBirdPair, stepBirdPair } from '@/domain/animals/birdPair';
import { DEFAULTS, settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { STRIDE } from '@/engine/mesh';
import { buildBird } from '@/scenes/actors/bird';
import { critters, pen } from '@/scenes/actors/sculpt';

beforeEach(() => resetBirdPair());
afterEach(() => {
  Object.assign(settings, DEFAULTS);
  Object.assign(world, { raining: false, time: 0 });
  light.night = 0;
});

const run = (seconds: number) => {
  const seen = new Set<string>();
  for (let t = 0; t < seconds; t += 1 / 30) {
    stepBirdPair(1 / 30);
    seen.add(birdPair.st === 'sit' ? `sit ${birdPair.at}` : birdPair.st);
  }
  return seen;
};

describe('the kingfisher pair', () => {
  it('moves about in daylight: branch, bridge and out of sight', () => {
    const seen = run(1200);
    expect([...seen]).toEqual(expect.arrayContaining(['sit branch', 'sit bridge', 'fly', 'gone']));
  });
  it('sleeps on the branch at night and in the rain', () => {
    light.night = 1;
    expect([...run(600)]).toEqual(['sit branch']);
    light.night = 0;
    world.raining = true;
    expect([...run(600)]).toEqual(['sit branch']);
  });
  it('leans together now and then', () => {
    let most = 0;
    for (let t = 0; t < 120; t += 1 / 30) {
      stepBirdPair(1 / 30);
      most = Math.max(most, birdPair.lean);
    }
    expect(most).toBeGreaterThan(0.8);
  });

  it('never passes through one another while perched', () => {
    bird.st = 'off';
    for (const lean of [0, 0.5, 1])
      for (let time = 0; time < 4; time += 0.13) {
        Object.assign(birdPair, { lean, close: lean === 1, look: [-0.7, 0.7] });
        if (lean === 0) birdPair.look = [0.7, -0.7];
        world.time = time;
        critters.n = 0;
        pen.need = true;
        pen.idx = [];
        buildBird();
        const x = (i: number) => critters.d[i * STRIDE],
          half = critters.n / 2,
          left = Math.max(...Array.from({ length: half }, (_, i) => x(i))),
          right = Math.min(...Array.from({ length: half }, (_, i) => x(half + i)));
        expect(left).toBeLessThan(right + 0.004);
      }
  });
});
