/**
 * What the interface shows. The simulation owns the live data; this holds copies that change only when something
 * worth redrawing happened, so React never runs inside the frame loop.
 */
import { type Book, type BookId, book } from '@/domain/book';
import type { BreathPhase } from '@/domain/breath';
import type { MusicLink } from '@/domain/musicLink';
import { type Pet, pets } from '@/domain/pets';
import { type Settings, settings } from '@/domain/settings';
import type { NowPlaying, SpotifyProblem } from '@/services/spotify';
import { createStore } from './createStore';

export type Status =
  | 'loading'
  | 'ready'
  /** The browser took the graphics context away; it usually gives it back within a second. */
  | 'recovering'
  /** Recovery failed or keeps failing. Only a reload helps. */
  | 'lost'
  | 'unsupported'
  | 'error';
export type TabId = 'scene' | 'garden' | 'fish' | 'life' | 'sound' | 'wish' | 'prefs' | 'book';
export type Toast =
  | { id: number; kind: 'found'; item: BookId }
  | { id: number; kind: 'grownUp'; name: string }
  | { id: number; kind: 'calmDone' };
export type LiveWeather = { state: 'loading' } | { state: 'failed' } | { state: 'ok'; wind: number; at: number };

/** How the last half second went. Only measured while the player asks to see it. */
export interface Stats {
  fps: number;
  /** The screen's own refreshes per second. */
  hz: number;
  /** Milliseconds of work per frame. */
  cpu: number;
  gpu: number | null;
  width: number;
  height: number;
  msaa: number;
  /** The resolution was lowered to keep up. */
  lowered: boolean;
  card: string;
}

export interface SpotifyState {
  /** This copy of the site is registered with Spotify. */
  available: boolean;
  connected: boolean;
  /** The radio plays Spotify instead of the garden's music. */
  tuned: boolean;
  now: NowPlaying | null;
  problem: SpotifyProblem | null;
}

export interface AppState {
  status: Status;
  /** How far the first load has come, 0..1. */
  loaded: number;
  settings: Settings;
  pets: Pet[];
  book: Book;
  /** Stamped since the book was last opened. */
  bookNew: BookId[];
  tab: TabId | null;
  hidden: boolean;
  playing: boolean;
  /** Music from elsewhere that plays instead of the garden's own. */
  link: MusicLink | null;
  /** The listener's own Spotify. */
  spotify: SpotifyState;
  /** Evening or night, when lanterns glow. */
  dark: boolean;
  live: LiveWeather;
  breath: { phase: BreathPhase; minutes: number } | null;
  veil: boolean;
  toast: Toast | null;
  stats: Stats | null;
  /** The graphics card in use. Known once the pond has started. */
  card: { name: string; integrated: boolean } | null;
}

export const app = createStore<AppState>({
  status: 'loading',
  loaded: 0,
  settings: { ...settings },
  pets: pets.map((p) => ({ ...p })),
  book: { ...book },
  bookNew: [],
  tab: null,
  hidden: false,
  playing: false,
  link: null,
  spotify: { available: false, connected: false, tuned: false, now: null, problem: null },
  dark: false,
  live: { state: 'loading' },
  breath: null,
  veil: false,
  toast: null,
  stats: null,
  card: null,
});

/** Copies the live data into the store, after a load or an import. */
export const publishAll = () =>
  app.set({ settings: { ...settings }, pets: pets.map((p) => ({ ...p })), book: { ...book } });
