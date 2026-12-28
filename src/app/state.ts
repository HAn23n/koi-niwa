/**
 * What the interface shows. The simulation owns the live data; this holds copies that change only when something
 * worth redrawing happened, so React never runs inside the frame loop.
 */
import { type Book, book } from '@/domain/book';
import type { BreathPhase } from '@/domain/breath';
import { type Pet, pets } from '@/domain/pets';
import { type Settings, settings } from '@/domain/settings';
import type { LocalSong } from '@/services/audio/localPlayer';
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
  | { id: number; kind: 'found'; item: keyof Book }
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

export interface AppState {
  status: Status;
  /** How far the first load has come, 0..1. */
  loaded: number;
  settings: Settings;
  pets: Pet[];
  book: Book;
  /** Something new is in the book. */
  bookDot: boolean;
  tab: TabId | null;
  hidden: boolean;
  playing: boolean;
  /** The file from the device that is playing instead of a record. */
  localSong: LocalSong | null;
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
  bookDot: false,
  tab: null,
  hidden: false,
  playing: false,
  localSong: null,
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
