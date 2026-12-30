/** Everything the player can change, with its defaults and allowed values. */
import { CITIES, type CityId } from '@/domain/cities';
import { parseMusicLink } from '@/domain/musicLink';
import { TRACKS, type TrackId } from '@/domain/tracks';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type Theme = 'garden' | 'sakura' | 'autumn' | 'winter';
export type Weather = 'clear' | 'mist' | 'rain';
export type View = 'pond' | 'low' | 'under';
export type Language = 'th' | 'en';

export interface Settings {
  lang: Language;
  /** The garden that opens next time, one that has run on this device. `place.kind` says which one is open. */
  place: 'classic' | 'mine';
  time: TimeOfDay | 'auto';
  weather: Weather;
  theme: Theme;
  mistAmt: number;
  rainAmt: number;
  bolt: boolean;
  wind: number;
  leaves: number;
  lotus: boolean;
  /** Paper lanterns on the bridge, and how many. */
  lamps: boolean;
  lampN: number;
  /** Lanterns drifting on the water at night, and how many. */
  floatLamps: boolean;
  floatN: number;
  bloom: number;
  carpet: number;
  moss: number;
  duck: number;
  toro: boolean;
  shishi: boolean;
  glowShroom: boolean;
  turtle: boolean;
  bird: boolean;
  /** Two kingfishers that live on the branch in the far corner. */
  birdPair: boolean;
  cat: boolean;
  ducks: boolean;
  rabbit: boolean;
  squirrel: boolean;
  owl: boolean;
  /** A red gate at the back of the garden. */
  torii: boolean;
  /** Stands in the garden in winter. */
  snowman: boolean;
  waterfall: boolean;
  /** Show the moon in its real phase instead of always full. */
  realMoon: boolean;
  coat: 'orange' | 'black' | 'calico' | 'grey' | 'white' | 'siam' | 'tux' | 'spot';
  face: 'sharp' | 'sleepy' | 'round';
  eyec: 'auto' | 'gold' | 'green' | 'blue' | 'copper';
  fry: boolean;
  view: View;
  live: boolean;
  city: CityId;
  wagasa: boolean;
  gusts: boolean;
  bookT: boolean;
  fishN: number;
  /** The number of fish in the player's own garden. */
  gardenFishN: number;
  fishSp: number;
  fishSz: number;
  flies: number;
  butts: number;
  fireflies: number;
  frog: boolean;
  track: TrackId | 'auto';
  /** The last Spotify link, kept for next time. */
  musicLink: string;
  /** The radio was last tuned to the listener's own Spotify. */
  spotify: boolean;
  volM: number;
  volN: number;
  sound: boolean;
  bright: number;
  quality: 'auto' | 'eco' | 'sharp' | 'custom';
  /** Used when quality is 'custom'. */
  gScale: number;
  gMsaa: '0' | '2' | '4' | '8';
  gLeaves: number;
  gSoft: boolean;
  gSway: 'full' | 'smooth' | 'saver';
  gFur: number;
  /** Frame limit: about 60, 30, or as fast as the screen. */
  fps: 'auto' | '30' | 'max';
  /** Lower the resolution while frames arrive late. */
  adapt: boolean;
  /** Show frame rate and graphics card. */
  stats: boolean;
}

export const DEFAULTS: Settings = {
  lang: 'th',
  place: 'classic',
  time: 'day',
  weather: 'clear',
  theme: 'garden',
  mistAmt: 0.8,
  rainAmt: 1,
  bolt: true,
  wind: 1,
  leaves: 1,
  lotus: true,
  lamps: true,
  lampN: 2,
  floatLamps: true,
  floatN: 3,
  bloom: 1,
  carpet: 0.6,
  moss: 0.7,
  duck: 0.35,
  toro: true,
  shishi: true,
  glowShroom: false,
  turtle: true,
  bird: true,
  birdPair: true,
  cat: true,
  ducks: false,
  rabbit: true,
  squirrel: true,
  owl: true,
  torii: false,
  snowman: true,
  waterfall: true,
  realMoon: true,
  coat: 'orange',
  face: 'sharp',
  eyec: 'auto',
  fry: true,
  view: 'pond',
  live: false,
  city: 'bkk',
  wagasa: true,
  gusts: true,
  bookT: false,
  fishN: 5,
  gardenFishN: 5,
  fishSp: 1,
  fishSz: 1,
  flies: 2,
  butts: 3,
  fireflies: 30,
  frog: true,
  track: 'auto',
  musicLink: '',
  spotify: false,
  volM: 0.8,
  volN: 0.8,
  sound: false,
  bright: 1,
  quality: 'auto',
  gScale: 1,
  gMsaa: '4',
  gLeaves: 1,
  gSoft: true,
  gSway: 'smooth',
  gFur: 12,
  fps: 'auto',
  adapt: false,
  stats: false,
};

const OPTIONS: Partial<Record<keyof Settings, readonly string[]>> = {
  lang: ['th', 'en'],
  place: ['classic', 'mine'],
  time: ['dawn', 'day', 'dusk', 'night', 'auto'],
  weather: ['clear', 'mist', 'rain'],
  theme: ['garden', 'sakura', 'autumn', 'winter'],
  coat: ['orange', 'black', 'calico', 'grey', 'white', 'siam', 'tux', 'spot'],
  face: ['sharp', 'sleepy', 'round'],
  eyec: ['auto', 'gold', 'green', 'blue', 'copper'],
  view: ['pond', 'low', 'under'],
  city: Object.keys(CITIES),
  quality: ['auto', 'eco', 'sharp', 'custom'],
  gMsaa: ['0', '2', '4', '8'],
  gSway: ['full', 'smooth', 'saver'],
  fps: ['auto', '30', 'max'],
  track: ['auto', ...TRACKS.map((t) => t.id)],
};

const LIMITS: Partial<Record<keyof Settings, readonly [number, number]>> = {
  mistAmt: [0.2, 1],
  rainAmt: [0.2, 1.6],
  wind: [0, 2],
  leaves: [0, 2],
  bloom: [0.3, 1],
  lampN: [1, 4],
  floatN: [1, 8],
  carpet: [0, 1],
  moss: [0, 1],
  duck: [0, 1],
  fishN: [1, 20],
  gardenFishN: [1, 20],
  fishSp: [0.4, 1.8],
  fishSz: [0.7, 1.3],
  flies: [0, 4],
  butts: [0, 6],
  fireflies: [0, 80],
  volM: [0, 1],
  volN: [0, 1],
  bright: [0.6, 1.6],
  gScale: [0.5, 1.5],
  gLeaves: [0.3, 1],
  gFur: [0, 24],
};

/** What has a fixed spot in the classic garden. The plot switches it off while it runs, and never saves that. */
export const CLASSIC_KEYS: readonly (keyof Settings)[] = [
  'turtle',
  'bird',
  'birdPair',
  'cat',
  'ducks',
  'rabbit',
  'squirrel',
  'owl',
  'torii',
  'snowman',
  'waterfall',
  'toro',
  'shishi',
  'glowShroom',
  'lotus',
  'lamps',
  'floatLamps',
  'wagasa',
  'frog',
  'flies',
  'butts',
  'fireflies',
  'leaves',
  'view',
];

export const settings: Settings = { ...DEFAULTS };

export const hasPetals = () => settings.theme === 'sakura' || settings.theme === 'autumn';

export const lotusOn = () => settings.lotus && settings.theme !== 'winter';

/** Keeps only known keys with allowed values, so an old or edited save can never break the scene. */
export function parseSettings(raw: unknown): Partial<Settings> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    const value = (raw as Record<string, unknown>)[key];
    const options = OPTIONS[key],
      limits = LIMITS[key];
    if (options) {
      if (typeof value === 'string' && options.includes(value)) out[key] = value;
    } else if (limits) {
      if (typeof value === 'number' && value >= limits[0] && value <= limits[1])
        out[key] = WHOLE.has(key) ? Math.round(value) : value;
    } else if (key === 'musicLink') {
      if (typeof value === 'string' && value.length < 500 && (!value || parseMusicLink(value))) out[key] = value;
    } else if (typeof value === 'boolean') out[key] = value;
  }
  // Older saves had one switch for both kinds of lamp.
  if (out.lamps === false && out.floatLamps === undefined) out.floatLamps = false;
  return out;
}
const WHOLE = new Set<keyof Settings>([
  'lampN',
  'floatN',
  'fishN',
  'gardenFishN',
  'flies',
  'butts',
  'fireflies',
  'gFur',
]);
