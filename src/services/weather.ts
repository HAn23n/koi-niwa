/** Live weather from Open-Meteo, cached for 15 minutes. Offline, the last report of the same place is used. */
import { CITIES, type CityId } from '@/domain/cities';
import type { WeatherReport } from '@/domain/liveWeather';

const CACHE_KEY = 'koi-niwa-weather';
export const FRESH_MS = 15 * 60_000;
const USABLE_MS = 6 * 60 * 60_000;
const TIMEOUT_MS = 10_000;

export interface CityWeather extends WeatherReport {
  city: CityId;
  at: number;
}

function readCache(city: CityId): CityWeather | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as CityWeather | null;
    const age = c ? Date.now() - c.at : NaN;
    return c?.city === city && Number.isFinite(c.code) && Number.isFinite(c.wind) && age >= 0 && age < USABLE_MS
      ? c
      : null;
  } catch {
    return null;
  }
}

async function askOpenMeteo(city: CityId, signal: AbortSignal): Promise<CityWeather> {
  const [latitude, longitude] = CITIES[city];
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'weather_code,wind_speed_10m',
    timezone: 'auto',
  });
  // AbortSignal.any would be shorter, but Safari before 17.4 does not have it.
  const request = new AbortController(),
    cancel = () => request.abort();
  signal.addEventListener('abort', cancel);
  const timer = setTimeout(cancel, TIMEOUT_MS);
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: request.signal });
    if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
    const { current } = (await response.json()) as { current?: { weather_code?: unknown; wind_speed_10m?: unknown } };
    const code = Number(current?.weather_code ?? NaN),
      wind = Number(current?.wind_speed_10m ?? NaN);
    if (!Number.isFinite(code) || !Number.isFinite(wind)) throw new Error('Open-Meteo sent an unexpected answer');
    return { city, code, wind, at: Date.now() };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}

/** Throws when there is neither a connection nor a usable older report. */
export async function getWeather(city: CityId, signal: AbortSignal): Promise<CityWeather> {
  const cached = readCache(city);
  if (cached && Date.now() - cached.at < FRESH_MS) return cached;
  let report: CityWeather;
  try {
    report = await askOpenMeteo(city, signal);
  } catch (error) {
    if (cached && !signal.aborted) return cached;
    throw error;
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(report));
  } catch {
    // Only means the next visit asks again.
  }
  return report;
}
