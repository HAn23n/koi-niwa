import { describe, expect, it } from 'vitest';
import { DEFAULTS, parseSettings, type Settings } from '@/domain/settings';

describe('parseSettings', () => {
  it('accepts its own output', () => {
    expect(parseSettings(JSON.parse(JSON.stringify(DEFAULTS)))).toEqual(DEFAULTS);
  });
  it('starts in Thai', () => {
    expect(DEFAULTS.lang).toBe('th');
  });
  it.each([null, undefined, 'text', 7, []])('survives %j', (raw) => {
    expect(parseSettings(raw)).toEqual({});
  });
  it('drops unknown keys, wrong types and values out of range', () => {
    const raw = {
      theme: 'desert',
      wind: 99,
      moss: NaN,
      fishN: '5',
      cat: 'yes',
      hack: true,
    };
    expect(parseSettings(raw)).toEqual({});
  });
  it('keeps the good part of a damaged record', () => {
    expect(parseSettings({ theme: 'winter', wind: -1, cat: false })).toEqual({ theme: 'winter', cat: false });
  });
  it('rounds counts, because half a fish cannot be drawn', () => {
    expect(parseSettings({ fishN: 6.4 } satisfies Partial<Settings>)).toEqual({ fishN: 6 });
  });
});
