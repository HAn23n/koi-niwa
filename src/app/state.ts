/**
 * What the interface shows. The simulation owns the live data; this holds copies that change only when something
 * worth redrawing happened, so React never runs inside the frame loop.
 */
import { type Book, book } from '@/domain/book';
import type { BreathPhase } from '@/domain/breath';
import { type Pet, pets } from '@/domain/pets';
import { type Settings, settings } from '@/domain/settings';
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

export interface AppState {
  status: Status;
  settings: Settings;
  pets: Pet[];
  book: Book;
  /** Something new is in the book. */
  bookDot: boolean;
  tab: TabId | null;
  hidden: boolean;
  playing: boolean;
  /** Evening or night, when lanterns glow. */
  dark: boolean;
  live: LiveWeather;
  breath: { phase: BreathPhase; minutes: number } | null;
  veil: boolean;
  toast: Toast | null;
}

export const app = createStore<AppState>({
  status: 'loading',
  settings: { ...settings },
  pets: pets.map((p) => ({ ...p })),
  book: { ...book },
  bookDot: false,
  tab: null,
  hidden: false,
  playing: false,
  dark: false,
  live: { state: 'loading' },
  breath: null,
  veil: false,
  toast: null,
});

/** Copies the live data into the store, after a load or an import. */
export const publishAll = () =>
  app.set({ settings: { ...settings }, pets: pets.map((p) => ({ ...p })), book: { ...book } });
