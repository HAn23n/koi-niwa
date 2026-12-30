import { afterEach, describe, expect, it } from 'vitest';
import { on } from '@/domain/events';
import { fish, pond, setFish, stepFish, syncFry } from '@/domain/fish';
import { GROWN, grown, parsePets, petLength, pets, petStage } from '@/domain/pets';
import { shoreDist } from '@/domain/pond';
import { DEFAULTS, settings } from '@/domain/settings';
import { drops } from '@/domain/world';

afterEach(() => {
  Object.assign(settings, DEFAULTS);
  pets.forEach((p) => (p.meals = 0));
  fish.length = pond.fry.length = pond.pellets.length = drops.length = 0;
});

describe('growth', () => {
  it('always rises and never passes full size', () => {
    let last = -1;
    for (let meals = 0; meals < 2000; meals += 25) {
      expect(grown(meals)).toBeGreaterThan(last);
      last = grown(meals);
    }
    expect(last).toBeLessThanOrEqual(1);
  });
  it('makes a fed fish longer', () => {
    const before = petLength(0);
    pets[0].meals = 80;
    expect(petLength(0)).toBeGreaterThan(before);
  });
  it('names the stages in order', () => {
    expect([0, 10, 30, GROWN].map((m) => petStage(m, true))).toEqual(['shy', 'warming', 'knows', 'parent']);
    expect(petStage(GROWN, false)).toBe('friend');
  });
});

describe('parsePets', () => {
  it('repairs names, patterns and counts', () => {
    const [a, b] = parsePets([{ name: 'x'.repeat(40), kind: 99, seed: -3, meals: 1e9 }, null], pets)!;
    expect(a).toEqual({ name: 'x'.repeat(16), kind: 5, seed: 0, meals: 99999 });
    expect(b).toEqual(pets[1]);
  });
  it('refuses anything that is not a list', () => {
    expect(parsePets({ 0: {} }, pets)).toBeNull();
  });
});

describe('the school', () => {
  it('keeps every fish in the water for ten minutes', () => {
    settings.fishN = 20;
    setFish(20);
    let outside = 0;
    for (let i = 0; i < 10 * 60 * 30; i++) {
      for (const f of fish) {
        stepFish(f, 1 / 30);
        if (shoreDist(f.x, f.z) < -0.15) outside++;
        if (![f.x, f.y, f.z, f.a].every(Number.isFinite)) throw new Error('A fish left the number line');
      }
      drops.length = 0;
    }
    expect(outside).toBe(0);
  });
  it('brings back a fish that a hard turn carried ashore', () => {
    setFish(1);
    // The narrow corner where about one school in a thousand used to lose a fish.
    Object.assign(fish[0], { x: -3.8, z: -3.95, a: -Math.PI / 2, sp: 0.4 });
    expect(shoreDist(fish[0].x, fish[0].z)).toBeLessThan(-0.1);
    for (let i = 0; i < 60 * 4; i++) stepFish(fish[0], 1 / 60);
    expect(shoreDist(fish[0].x, fish[0].z)).toBeGreaterThan(0);
  });
  it('eats food dropped nearby and remembers it', () => {
    setFish(5);
    const fed: number[] = [],
      off = on('fed', (id) => fed.push(id));
    pond.pellets.push({ x: fish[0].x, z: fish[0].z, h: 0, v: 0, t: 22 });
    for (let i = 0; i < 60 * 20 && pond.pellets.length; i++) for (const f of fish) stepFish(f, 1 / 60);
    off();
    expect(pond.pellets).toHaveLength(0);
    expect(fed).toHaveLength(1);
    expect(pets[fed[0]].meals).toBe(1);
  });
  it('gives a grown fish fry, and takes them away when they are switched off', () => {
    setFish(5);
    pets[2].meals = GROWN;
    syncFry();
    expect(pond.fry.length).toBeGreaterThan(0);
    expect(pond.fry.every((f) => f.mom === 2)).toBe(true);
    settings.fry = false;
    syncFry();
    expect(pond.fry).toHaveLength(0);
  });
});
