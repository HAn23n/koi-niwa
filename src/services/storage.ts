/**
 * Everything worth remembering, in one versioned record in localStorage. The same record is what the player exports
 * to a file and imports on another device. It holds both gardens; a page only ever changes the one it has open.
 */
import { type Book, book, parseBook } from '@/domain/book';
import { type Layout, parseLayout } from '@/domain/garden/layout';
import { garden, openPlot } from '@/domain/garden/plot';
import { type Pet, firstPets, parsePets, pets } from '@/domain/pets';
import { type Place, place } from '@/domain/place';
import { CLASSIC_KEYS, DEFAULTS, type Settings, parseSettings, settings } from '@/domain/settings';

export const SAVE_KEY = 'koi-niwa';
export const SAVE_VERSION = 3;
const PERF_KEY = 'koi-niwa-perf-2';
const MAX_IMPORT_BYTES = 200_000;

export interface SaveFile {
  app: 'koi-niwa';
  version: number;
  savedAt: string;
  settings: Settings;
  /** The fish of the classic garden. */
  pets: Pet[];
  book: Book;
  /** The player's own garden and its fish. Null until it was first opened. */
  garden: Layout | null;
  gardenPets: Pet[] | null;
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
  // There was only the classic garden.
  2: (save) => ({ ...save, garden: null, gardenPets: null }),
};

export function migrate(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  let save = raw as Record<string, unknown>;
  if (save.app !== 'koi-niwa' || typeof save.version !== 'number') return null;
  for (let v = save.version; v < SAVE_VERSION; v++) save = MIGRATIONS[v]?.(save) ?? save;
  return save;
}

const copy = (list: readonly Pet[]) => list.map((pet) => ({ ...pet }));

const NEW: SaveFile = {
  app: 'koi-niwa',
  version: SAVE_VERSION,
  savedAt: '',
  settings: DEFAULTS,
  pets: firstPets(),
  book: {},
  garden: null,
  gardenPets: null,
};
/** The record as this page last read or wrote it. */
let loaded = NEW;
/** The layout that the record and this page last agreed on. */
let agreed: Layout | null = null;
/** The page is about to be replaced by a new one, which must find the record as it is now. */
let left = false;

/** A whole record. Anything missing or invalid comes from `base`. */
const complete = (save: Record<string, unknown>, base: SaveFile): SaveFile => ({
  ...base,
  settings: { ...base.settings, ...parseSettings(save.settings) },
  pets: parsePets(save.pets, base.pets) ?? base.pets,
  book: parseBook(save.book),
  // Checked where it is opened or imported: that takes too long for every save.
  garden: (save.garden as Layout | null | undefined) ?? base.garden,
  gardenPets: parsePets(save.gardenPets, base.gardenPets ?? firstPets()) ?? base.gardenPets,
});

/** The record as it is now: another tab may have written it since. */
function stored(): SaveFile {
  try {
    const save = migrate(JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null'));
    if (save) return complete(save, loaded);
  } catch {
    // Storage is blocked or the record is damaged: go on with what is known rather than fail.
  }
  return loaded;
}

function snapshot(): SaveFile {
  const kept = stored(),
    mine = place.kind === 'mine',
    // Belongs to the garden that is not open.
    others: readonly (keyof Settings)[] = mine ? [...CLASSIC_KEYS, 'fishN'] : ['gardenFishN'];
  return {
    ...kept,
    savedAt: new Date().toISOString(),
    settings: { ...settings, ...Object.fromEntries(others.map((key) => [key, kept.settings[key]])) },
    // Both gardens fill the same book, perhaps in two tabs. The first day counts.
    book: { ...book, ...kept.book },
    ...(mine
      ? {
          // A tab left open since yesterday must not undo what another one has built.
          garden: garden.layout === agreed && kept.garden ? kept.garden : garden.layout,
          gardenPets: copy(pets),
        }
      : { pets: copy(pets) }),
  };
}

/** Opens the garden the link asks for, or the one the record names, and fills it from the record. */
export function loadSave(wanted?: Place['kind']) {
  left = false;
  loaded = NEW;
  loaded = stored();
  Object.assign(settings, loaded.settings);
  if (wanted) settings.place = wanted;
  let fish = loaded.pets;
  if (settings.place === 'mine') {
    openPlot(parseLayout(loaded.garden) ?? undefined);
    agreed = garden.layout;
    fish = loaded.gardenPets ?? firstPets();
  }
  fish.forEach((pet, i) => Object.assign(pets[i], pet));
  for (const id of Object.keys(book) as (keyof Book)[]) delete book[id];
  Object.assign(book, loaded.book);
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
/** False when the browser refused. */
export function saveNow() {
  clearTimeout(timer);
  timer = 0;
  if (left) return false;
  const save = snapshot();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // See canSave.
    return false;
  }
  loaded = save;
  agreed = garden.layout;
  return true;
}
/** Writes, then refuses every later save of this page. False when the write failed: then stay, and nothing is lost. */
export function leavePage() {
  if (!left) left = saveNow();
  return left;
}
/** Writes a waiting save at once. Used when the page is about to close. */
export function flushSave() {
  if (timer) saveNow();
}

export const exportSave = () => new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });

/** Replaces the record by the file's. The caller loads the page anew; until then nothing else is saved. */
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
  const now = snapshot(),
    layout = parseLayout(save.garden),
    // A file from before there were two gardens is about the classic one.
    next = complete({ ...save, garden: layout }, { ...now, settings: { ...now.settings, place: 'classic' } });
  // Whether sound is on belongs to this device, not to the file.
  next.settings.sound = now.settings.sound;
  // The garden that stays keeps its number of fish.
  if (!layout) next.settings.gardenFishN = now.settings.gardenFishN;
  localStorage.setItem(SAVE_KEY, JSON.stringify(next));
  left = true;
}

/** The two gardens ask different things of a graphics card. */
const perfKey = () => (place.kind === 'mine' ? `${PERF_KEY}-mine` : PERF_KEY);
/** The quality tier this device settled on last time. */
export function loadTier() {
  try {
    const v = Number(localStorage.getItem(perfKey()));
    return v === 1 || v === 2 ? v : 0;
  } catch {
    return 0;
  }
}
export function saveTier(tier: number) {
  try {
    localStorage.setItem(perfKey(), String(tier));
  } catch {
    // The device will simply measure itself again next time.
  }
}
