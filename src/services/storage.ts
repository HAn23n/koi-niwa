/**
 * Everything worth remembering, in one versioned record in localStorage. The same record is what the player exports
 * to a file and imports on another device.
 */
import { type Book, book, parseBook } from '@/domain/book';
import { type Pet, parsePets, pets } from '@/domain/pets';
import { place } from '@/domain/place';
import { type Settings, parseSettings, settings } from '@/domain/settings';

export const SAVE_KEY = 'koi-niwa';
export const SAVE_VERSION = 2;
const PERF_KEY = 'koi-niwa-perf-2';
const MAX_IMPORT_BYTES = 200_000;

export interface SaveFile {
  app: 'koi-niwa';
  version: number;
  savedAt: string;
  settings: Settings;
  pets: Pet[];
  book: Book;
}
export class InvalidSaveError extends Error {}

/**
 * Upgrades from version n to n + 1. When the shape of the record changes, raise SAVE_VERSION and add a step here;
 * never edit an old step, because saves of every age pass through them in order.
 */
const MIGRATIONS: Record<number, (save: Record<string, unknown>) => Record<string, unknown>> = {
  // The book used to count how often each moment was seen; now it keeps only the first day.
  1: (save) => ({
    ...save,
    book: Object.fromEntries(
      Object.entries((save.book ?? {}) as Record<string, { d?: unknown } | null>).map(([id, seen]) => [id, seen?.d]),
    ),
  }),
};

export function migrate(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  let save = raw as Record<string, unknown>;
  if (save.app !== 'koi-niwa' || typeof save.version !== 'number') return null;
  for (let v = save.version; v < SAVE_VERSION; v++) save = MIGRATIONS[v]?.(save) ?? save;
  return save;
}

/** Puts a record into the running pond. Anything missing or invalid keeps its current value. */
function restore(save: Record<string, unknown>) {
  Object.assign(settings, parseSettings(save.settings));
  // The player's own garden has other fish than the classic one.
  if (place.kind === 'classic') parsePets(save.pets)?.forEach((pet, i) => Object.assign(pets[i], pet));
  for (const id of Object.keys(book) as (keyof Book)[]) delete book[id];
  Object.assign(book, parseBook(save.book));
}

const snapshot = (): SaveFile => ({
  app: 'koi-niwa',
  version: SAVE_VERSION,
  savedAt: new Date().toISOString(),
  settings: { ...settings },
  pets: pets.map((p) => ({ ...p })),
  book: { ...book },
});

export function loadSave() {
  try {
    const save = migrate(JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null'));
    if (save) restore(save);
  } catch {
    // Storage is blocked or the record is damaged: start fresh rather than fail.
  }
}

/** Private windows and full disks refuse to save. The interface says so instead of losing fish silently. */
export function canSave() {
  try {
    localStorage.setItem(`${SAVE_KEY}-probe`, '1');
    localStorage.removeItem(`${SAVE_KEY}-probe`);
    return true;
  } catch {
    return false;
  }
}

let timer = 0;
export function saveSoon() {
  clearTimeout(timer);
  timer = window.setTimeout(saveNow, 400);
}
// shortcut: the player's own garden is not saved, so that it cannot spoil the classic one; phase 2 gives it a record
export function saveNow() {
  clearTimeout(timer);
  timer = 0;
  if (place.kind === 'mine') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot()));
  } catch {
    // See canSave.
  }
}
/** Writes a waiting save at once. Used when the page is about to close. */
export function flushSave() {
  if (timer) saveNow();
}

export const exportSave = () => new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });

export async function importSave(file: Blob) {
  if (file.size > MAX_IMPORT_BYTES) throw new InvalidSaveError('The file is too large');
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new InvalidSaveError('The file is not JSON');
  }
  const save = migrate(raw);
  if (!save || !Array.isArray(save.pets)) throw new InvalidSaveError('The file is not a Koi Niwa save');
  restore(save);
  saveNow();
}

/** The quality tier this device settled on last time. */
export function loadTier() {
  try {
    const v = Number(localStorage.getItem(PERF_KEY));
    return v === 1 || v === 2 ? v : 0;
  } catch {
    return 0;
  }
}
export function saveTier(tier: number) {
  if (place.kind === 'mine') return;
  try {
    localStorage.setItem(PERF_KEY, String(tier));
  } catch {
    // The device will simply measure itself again next time.
  }
}
