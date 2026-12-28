import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sceneWeather } from '@/domain/liveWeather';
import { parseSettings } from '@/domain/settings';
import { FRESH_MS, getWeather } from '@/services/weather';

describe('sceneWeather', () => {
  it.each([
    [0, 'clear'],
    [3, 'clear'],
    [45, 'mist'],
    [48, 'mist'],
    [51, 'rain'],
    [95, 'rain'],
    [99, 'rain'],
  ])('code %i means %s', (code, weather) => {
    expect(sceneWeather({ code, wind: 5 }).weather).toBe(weather);
  });
  it('always gives settings the pond accepts', () => {
    for (let code = 0; code <= 99; code++)
      for (const wind of [0, 12, 300]) {
        const s = sceneWeather({ code, wind });
        expect(parseSettings(s)).toEqual(s);
      }
  });
});

describe('getWeather', () => {
  const memory = new Map<string, string>(),
    signal = new AbortController().signal;
  const answer = (code: number) =>
    vi.fn(async () => new Response(JSON.stringify({ current: { weather_code: code, wind_speed_10m: 8 } })));
  beforeEach(() => {
    memory.clear();
    vi.useFakeTimers({ now: new Date('2026-12-28T10:00:00Z') });
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => void memory.set(k, v),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('asks once, then answers from the cache for 15 minutes', async () => {
    const fetch = answer(61);
    vi.stubGlobal('fetch', fetch);
    await getWeather('bkk', signal);
    vi.advanceTimersByTime(FRESH_MS - 1000);
    expect((await getWeather('bkk', signal)).code).toBe(61);
    expect(fetch).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(2000);
    await getWeather('bkk', signal);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('asks again for another city', async () => {
    const fetch = answer(0);
    vi.stubGlobal('fetch', fetch);
    await getWeather('bkk', signal);
    await getWeather('cnx', signal);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('uses the last report while offline, but not a very old one', async () => {
    vi.stubGlobal('fetch', answer(45));
    await getWeather('bkk', signal);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline');
      }),
    );
    vi.advanceTimersByTime(60 * 60_000);
    expect((await getWeather('bkk', signal)).code).toBe(45);
    vi.advanceTimersByTime(6 * 60 * 60_000);
    await expect(getWeather('bkk', signal)).rejects.toThrow('offline');
  });
  it.each([
    ['an error status', new Response('', { status: 500 })],
    ['a strange body', new Response('{"current":{}}')],
  ])('fails on %s', async (_, response) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response),
    );
    await expect(getWeather('bkk', signal)).rejects.toThrow('Open-Meteo');
  });
});
