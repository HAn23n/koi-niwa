/** Turns a weather report into the pond's own weather. */
import type { Settings } from '@/domain/settings';
import { clamp } from '@/shared/math';

/** WMO weather code and wind speed in km/h. */
export interface WeatherReport {
  code: number;
  wind: number;
}

const LIGHT = new Set([51, 56, 61, 66, 71, 80, 85]);
const HEAVY = new Set([55, 57, 65, 67, 75, 82, 86, 99]);

export function sceneWeather({ code, wind }: WeatherReport): Partial<Settings> {
  const breeze = clamp(Math.round((0.4 + wind / 22) * 10) / 10, 0.2, 2);
  if (code === 45 || code === 48) return { weather: 'mist', wind: breeze };
  if (code < 51) return { weather: 'clear', wind: breeze };
  return { weather: 'rain', rainAmt: LIGHT.has(code) ? 0.5 : HEAVY.has(code) ? 1.5 : 1, wind: breeze };
}
