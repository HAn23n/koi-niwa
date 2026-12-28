import { afterEach, describe, expect, it, vi } from 'vitest';
import { breath, breathStart, breathStop, stepBreath } from '@/domain/breath';
import { parseBook } from '@/domain/book';
import { cam, camHit, screenToFrame, setView, updateRect, viewport, worldToScreen } from '@/domain/camera';
import { emit, listenerCount, on } from '@/domain/events';
import { drift, scatterLeaves, stepLeaves } from '@/domain/leaves';
import { onDeck, randomSpot, shoreDist } from '@/domain/pond';
import { asCustom, graphics, pickGraphics, PROFILES, quality } from '@/domain/quality';
import { DEFAULTS, parseSettings, settings, type Theme } from '@/domain/settings';
import { currentTrack } from '@/domain/tracks';
import { update } from '@/domain/update';
import { sendWish, wishes } from '@/domain/wishes';
import { drops, world } from '@/domain/world';
import { createRng } from '@/scenes/random';

afterEach(() => Object.assign(settings, DEFAULTS));

describe('events', () => {
  it('reach listeners until they leave', () => {
    const before = listenerCount(),
      heard = vi.fn(),
      off = on('plop', heard);
    emit('plop', 1, 0.5);
    off();
    emit('plop', 2, 0.5);
    expect(heard.mock.calls).toEqual([[1, 0.5]]);
    expect(listenerCount()).toBe(before);
  });
});

describe('camera', () => {
  it('finds the water point behind a pixel in every window shape', () => {
    for (const [w, h] of [
      [1920, 1080],
      [390, 844],
      [844, 390],
    ]) {
      Object.assign(viewport, { w, h });
      updateRect();
      const [sx, sy] = worldToScreen(-0.4, 0, -2.6),
        hit = camHit(...(screenToFrame(sx, sy) as [number, number]))!;
      expect(hit[0]).toBeCloseTo(-0.4, 5);
      expect(hit[1]).toBeCloseTo(-2.6, 5);
    }
  });
  it('hides the trip under water behind the veil', () => {
    setView('pond', true);
    const veil: boolean[] = [],
      off = on('veil', (v) => veil.push(v));
    setView('under');
    expect(cam.mode).toBe('pond');
    for (let i = 0; i < 40; i++) update(1 / 60);
    off();
    expect(cam.mode).toBe('under');
    expect(veil).toEqual([true, false]);
    setView('pond', true);
  });
});

describe('pond', () => {
  it('only offers spots that are in the water', () => {
    for (let i = 0; i < 500; i++) {
      const [x, z] = randomSpot();
      expect(shoreDist(x, z)).toBeGreaterThan(0.2);
    }
  });
  it('knows the bridge from the water', () => {
    expect(onDeck(-0.4, -2.6)).toBe(false);
  });
});

describe('leaves', () => {
  it.each(['garden', 'sakura', 'autumn', 'winter'] as Theme[])(
    'stay within their limit after 20 minutes of %s',
    (theme) => {
      settings.theme = theme;
      settings.leaves = 2;
      drift.leaves = [];
      drift.petals = 0;
      scatterLeaves();
      let most = 0;
      for (let i = 0; i < 20 * 60 * 20; i++) {
        stepLeaves(1 / 20);
        drops.length = 0;
        most = Math.max(most, drift.leaves.length);
      }
      expect(most).toBeLessThanOrEqual(420 + 48);
      expect(drift.petals).toBe(drift.leaves.filter((l) => l.pet).length);
    },
  );
});

describe('breathing', () => {
  it('goes in 4, holds 2, out 6, and ends by itself after three minutes', () => {
    const phases: string[] = [],
      done = vi.fn(),
      off = [
        on('breath', () => {
          if (breath.on && phases.at(-1) !== breath.phase) phases.push(breath.phase);
        }),
        on('calmDone', done),
      ];
    breathStart();
    for (let i = 0; i < 183 * 60; i++) stepBreath(1 / 60);
    off.forEach((stop) => stop());
    expect(phases.slice(0, 5)).toEqual(['ready', 'in', 'hold', 'out', 'in']);
    expect(breath.on).toBe(false);
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('does not celebrate when it is stopped early', () => {
    const done = vi.fn(),
      off = on('calmDone', done);
    breathStart();
    breathStop();
    off();
    expect(done).not.toHaveBeenCalled();
  });
});

describe('small rules', () => {
  it('keeps at most six lanterns, each in its own slot', () => {
    for (let i = 0; i < 9; i++) sendWish(`wish ${i}`, i % 4);
    expect(wishes).toHaveLength(6);
    expect(new Set(wishes.map((w) => w.slot)).size).toBe(6);
    expect(wishes.at(-1)!.t).toBe('wish 8');
    wishes.length = 0;
  });
  it('plays the record of the season unless one was chosen', () => {
    expect(currentTrack({ ...DEFAULTS, theme: 'winter' })).toBe('box');
    expect(currentTrack({ ...DEFAULTS, theme: 'winter', track: 'lofi' })).toBe('lofi');
  });
  it('picks the graphics from the setting, or from what the device managed', () => {
    quality.auto = 1;
    settings.quality = 'auto';
    pickGraphics(2);
    expect(graphics).toMatchObject(PROFILES[1]);
    settings.quality = 'eco';
    pickGraphics(2);
    expect(graphics).toMatchObject(PROFILES[2]);
    settings.quality = 'sharp';
    pickGraphics(2);
    expect(graphics.pixels).toBeGreaterThan(PROFILES[0].pixels);
    quality.auto = 0;
    settings.quality = 'auto';
    pickGraphics(1);
  });
  it('starts fine-tuning from what is on screen', () => {
    settings.quality = 'eco';
    pickGraphics(2);
    const before = { ...graphics };
    Object.assign(settings, asCustom(1.4, 2));
    expect(parseSettings(settings)).toMatchObject({ quality: 'custom', gScale: 0.7, gMsaa: '2' });
    pickGraphics(2);
    const { leaves, soft, sway, fur, msaa } = before;
    expect(graphics).toMatchObject({ density: 1.4, leaves, soft, sway, fur, msaa });
    Object.assign(settings, DEFAULTS);
    pickGraphics(1);
  });
  it('drops book entries it cannot trust', () => {
    expect(
      parseBook({
        frog: { d: '2026-01-02', n: 2 },
        cat: { d: '<b>', n: 1 },
        dragon: { d: '2026-01-02', n: 1 },
        snow: { d: '2026-01-02', n: 'x' },
      }),
    ).toEqual({ frog: { d: '2026-01-02', n: 2 } });
  });
  it('grows the same garden from the same seed', () => {
    const a = createRng(77),
      b = createRng(77),
      first = Array.from({ length: 50 }, () => a());
    expect(Array.from({ length: 50 }, () => b())).toEqual(first);
    const c = createRng(1);
    c.state = a.state;
    expect(c()).toBe(a());
  });
  it('runs a stormy hour without the numbers going wrong', () => {
    world.raining = true;
    for (let i = 0; i < 60 * 60 * 20; i++) {
      update(1 / 20);
      drops.length = 0;
    }
    expect([world.time, world.wet, world.mist, world.flash, drift.gust].every(Number.isFinite)).toBe(true);
    expect(world.pulses.length).toBeLessThan(5);
    world.raining = false;
  });
});
