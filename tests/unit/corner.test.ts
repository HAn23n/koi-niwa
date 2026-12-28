import { afterEach, describe, expect, it } from 'vitest';
import { deckLamps, floatLamps, shoreDist } from '@/domain/pond';
import { DEFAULTS, parseSettings, settings } from '@/domain/settings';

afterEach(() => Object.assign(settings, DEFAULTS));

describe('lamps', () => {
  it('starts with the lamps the pond always had', () => {
    expect([deckLamps().length, floatLamps().length]).toEqual([2, 3]);
  });
  it('switches and counts the two kinds apart', () => {
    Object.assign(settings, { lamps: false, floatN: 8 });
    expect([deckLamps().length, floatLamps().length]).toEqual([0, 8]);
    Object.assign(settings, { lamps: true, lampN: 4, floatLamps: false });
    expect([deckLamps().length, floatLamps().length]).toEqual([4, 0]);
  });
  it('keeps every floating lamp on the water', () => {
    settings.floatN = 8;
    for (const [x, z] of floatLamps()) expect(shoreDist(x, z)).toBeGreaterThan(0.1);
  });
  it('keeps both kinds off for a player who had switched lamps off', () => {
    expect(parseSettings({ lamps: false })).toMatchObject({ lamps: false, floatLamps: false });
    expect(parseSettings({ lamps: false, floatLamps: true })).toMatchObject({ floatLamps: true });
  });
  it('rounds and limits the counts', () => {
    expect(parseSettings({ lampN: 2.6, floatN: 99 })).toEqual({ lampN: 3 });
  });
});
