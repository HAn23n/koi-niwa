import { beforeEach, describe, expect, it, vi } from 'vitest';
import { backToClassic, openPlace, resetSettings, uploadSave } from '@/app/actions';
import { applySettings } from '@/app/applySettings';
import { book } from '@/domain/book';
import type { Layout } from '@/domain/garden/layout';
import { closePlot, garden, setLayout } from '@/domain/garden/plot';
import { firstPets, pets } from '@/domain/pets';
import { place } from '@/domain/place';
import { DEFAULTS, settings } from '@/domain/settings';
import {
  exportSave,
  flushSave,
  importSave,
  InvalidSaveError,
  leavePage,
  loadSave,
  loadTier,
  migrate,
  rememberPlace,
  SAVE_KEY,
  SAVE_VERSION,
  type SaveFile,
  saveNow,
  saveSoon,
  saveTier,
} from '@/services/storage';

const memory = new Map<string, string>();
const record = () => JSON.parse(memory.get(SAVE_KEY)!) as SaveFile;
const store = (save: object) => void memory.set(SAVE_KEY, JSON.stringify(save));
const fileOf = (save: object) => new Blob([JSON.stringify(save)]);
/** What a new page does: it knows nothing until it has read the record. */
function newPage(wanted?: 'classic' | 'mine') {
  closePlot();
  Object.assign(settings, DEFAULTS);
  firstPets().forEach((pet, i) => Object.assign(pets[i], pet));
  for (const id of Object.keys(book) as (keyof typeof book)[]) delete book[id];
  loadSave(wanted);
}
/** The open garden with one more bush. */
const planted = (x = 0): Layout => ({
  water: garden.layout.water,
  items: [...garden.layout.items, { id: 'bush', x, z: 0, turn: 0 }],
});

const replace = vi.fn();
const refuse = () => {
  localStorage.setItem = () => {
    throw new Error('full');
  };
};
beforeEach(() => {
  memory.clear();
  replace.mockClear();
  vi.stubGlobal('location', { pathname: '/', replace });
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
    removeItem: (k: string) => void memory.delete(k),
  });
  newPage();
});

describe('saving', () => {
  it('brings back settings, fish and the book', () => {
    settings.theme = 'winter';
    pets[1].meals = 42;
    pets[1].name = 'Taro';
    book.frog = '2026-12-28';
    saveNow();
    settings.theme = 'garden';
    pets[1].meals = 0;
    pets[1].name = '';
    delete book.frog;
    loadSave();
    expect(settings.theme).toBe('winter');
    expect(pets[1]).toMatchObject({ meals: 42, name: 'Taro' });
    expect(book.frog).toBe('2026-12-28');
  });
  it('keeps the days from the time when the book still counted', () => {
    memory.set(
      SAVE_KEY,
      '{"app":"koi-niwa","version":1,"book":{"frog":{"d":"2026-12-28","n":3},"cat":null,"moon":{"n":2}}}',
    );
    loadSave();
    expect(book).toEqual({ frog: '2026-12-28' });
  });
  it.each(['{broken', '[]', '{"app":"other","version":1}', '""'])('starts fresh from %s', (text) => {
    memory.set(SAVE_KEY, text);
    loadSave();
    expect(settings).toEqual(DEFAULTS);
  });
  it('does not fail when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    });
    expect(() => {
      loadSave();
      saveNow();
    }).not.toThrow();
  });
  it('reads a record from a newer version as far as it can', () => {
    const save = migrate({ app: 'koi-niwa', version: SAVE_VERSION + 5, settings: { theme: 'autumn' } });
    expect(save).toMatchObject({ settings: { theme: 'autumn' } });
  });
});

describe('moving to another device', () => {
  it('imports what it exported', async () => {
    pets[0].meals = 77;
    settings.coat = 'calico';
    const file = exportSave();
    pets[0].meals = 0;
    settings.coat = 'orange';
    await importSave(file);
    newPage();
    expect(pets[0].meals).toBe(77);
    expect(settings.coat).toBe('calico');
  });
  it.each([
    ['not json', 'hello'],
    ['another app', '{"app":"x","version":1,"pets":[]}'],
    ['no fish', '{"app":"koi-niwa","version":1}'],
    ['too large', ' '.repeat(300_000)],
  ])('refuses a file with %s and changes nothing', async (_, text) => {
    saveNow();
    const before = memory.get(SAVE_KEY);
    await expect(importSave(new Blob([text]))).rejects.toBeInstanceOf(InvalidSaveError);
    expect(memory.get(SAVE_KEY)).toBe(before);
    pets[0].meals = 9;
    expect(saveNow()).toBe(true);
    expect(record().pets[0].meals).toBe(9);
  });
});

describe('two gardens', () => {
  it('starts the new plot with fish of its own', () => {
    pets[0].name = 'Taro';
    pets[0].meals = 42;
    saveNow();
    newPage('mine');
    expect(pets).toEqual(firstPets());
    newPage('classic');
    expect(pets[0]).toMatchObject({ name: 'Taro', meals: 42 });
  });
  it('keeps the floating lanterns switch in both gardens', () => {
    newPage('mine');
    settings.floatLamps = false;
    saveNow();
    expect(record().settings).toMatchObject({ floatLamps: false, lamps: true });
  });

  it('saves the plot and leaves every classic switch, fish and count alone', () => {
    Object.assign(settings, { cat: false, lamps: true, fishN: 9, view: 'low', fireflies: 12 });
    pets[0].meals = 40;
    saveNow();
    saveTier(1);
    const before = record();
    newPage('mine');
    applySettings();
    rememberPlace();
    expect(settings).toMatchObject({ lamps: false, fireflies: 0, view: 'pond' });
    Object.assign(settings, { theme: 'winter', gardenFishN: 3 });
    pets[0].meals = 7;
    setLayout(planted());
    saveNow();
    saveTier(2);
    expect(record()).toEqual({
      ...before,
      savedAt: expect.any(String) as string,
      settings: { ...before.settings, place: 'mine', theme: 'winter', gardenFishN: 3 },
      garden: garden.layout,
      gardenPets: pets,
    });
    expect(loadTier()).toBe(2);
    newPage('classic');
    expect(loadTier()).toBe(1);
  });
  it('keeps what another tab saved for the other garden', () => {
    saveNow();
    const theirs = { water: 'as it is', items: [] };
    store({
      ...record(),
      garden: theirs,
      gardenPets: firstPets().map((p) => ({ ...p, meals: 5 })),
      settings: { ...settings, gardenFishN: 17 },
      book: { owl: '2026-12-01', moon: '2026-12-02' },
    });
    Object.assign(book, { frog: '2026-12-28', moon: '2026-12-30' });
    pets[0].meals = 3;
    saveNow();
    expect(record()).toMatchObject({ garden: theirs, settings: { gardenFishN: 17 } });
    expect(record().gardenPets![0].meals).toBe(5);
    expect(record().pets[0].meals).toBe(3);
    expect(record().book).toEqual({ frog: '2026-12-28', owl: '2026-12-01', moon: '2026-12-02' });
  });
  it('keeps the newer garden of another tab until this one changes its own', () => {
    newPage('mine');
    saveNow();
    const theirs = planted(4);
    store({ ...record(), garden: theirs });
    pets[0].meals = 3;
    saveNow();
    expect(record().garden).toEqual(theirs);
    setLayout(planted(8));
    saveNow();
    expect(record().garden).toEqual(garden.layout);
    expect(record().garden!.items[0].x).toBe(8);
  });
  it.each(['', '{broken', '{"app":"koi-niwa","version":2,"pets":[null],"settings":5}'])(
    'falls back on what the page loaded when the record has become "%s"',
    (text) => {
      const spoil = () => (text ? memory.set(SAVE_KEY, text) : memory.clear());
      newPage('mine');
      setLayout(planted());
      pets[1].meals = 8;
      saveNow();
      newPage('classic');
      settings.cat = false;
      pets[0].meals = 6;
      saveNow();
      const { garden: layout, gardenPets } = record();
      newPage('classic');
      spoil();
      saveNow();
      expect(record()).toMatchObject({ garden: layout, gardenPets });

      newPage('mine');
      spoil();
      saveNow();
      expect(record()).toMatchObject({ settings: { cat: false }, garden: layout, gardenPets });
      expect(record().pets[0].meals).toBe(6);
    },
  );
  it('keeps what this page saved when the record is lost afterwards', () => {
    newPage('mine');
    saveNow();
    newPage('mine');
    setLayout(planted());
    saveNow();
    // As a page of version 2 in another tab would leave it.
    store({ ...record(), version: 2, garden: undefined, gardenPets: undefined });
    pets[0].meals = 3;
    saveNow();
    expect(record().garden).toEqual(garden.layout);
    memory.clear();
    saveNow();
    expect(record().garden).toEqual(garden.layout);
  });
  it('brings back the garden and its fish', () => {
    newPage('mine');
    setLayout(planted());
    pets[2].name = 'Momo';
    settings.gardenFishN = 11;
    rememberPlace();
    const { layout } = garden;
    newPage();
    expect(place.kind).toBe('mine');
    expect(garden.layout).toEqual(layout);
    expect(pets[2].name).toBe('Momo');
    expect(settings).toMatchObject({ gardenFishN: 11, fishN: DEFAULTS.fishN, place: 'mine' });
  });
  it('upgrades a record of version 2 without a garden, and keeps its fish', () => {
    pets[0].meals = 42;
    saveNow();
    store({ ...record(), version: 2, garden: undefined, gardenPets: undefined });
    newPage();
    expect(place.kind).toBe('classic');
    expect(pets[0].meals).toBe(42);
    saveNow();
    expect(record()).toMatchObject({ version: SAVE_VERSION, garden: null, gardenPets: null });
  });
  it('opens the plot with fish and ponds when its part of the record is damaged', () => {
    pets[0].meals = 42;
    saveNow();
    store({ ...record(), garden: { water: 7 }, gardenPets: [null, { name: 'Momo', meals: 'x' }] });
    newPage('mine');
    expect(garden.layout.water).not.toBe('');
    expect(pets[0]).toEqual(firstPets()[0]);
    expect(pets[1]).toMatchObject({ name: 'Momo', meals: 0 });
    saveNow();
    expect(record().pets[0].meals).toBe(42);
  });
  it('restores the defaults without leaving the garden or emptying it', () => {
    settings.cat = false;
    settings.fishN = 9;
    saveNow();
    newPage('mine');
    applySettings();
    rememberPlace();
    setLayout(planted());
    pets[0].meals = 7;
    settings.theme = 'winter';
    settings.gardenFishN = 12;
    resetSettings();
    flushSave();
    expect(record()).toMatchObject({
      settings: { place: 'mine', theme: 'garden', gardenFishN: 5, cat: false, fishN: 9 },
      garden: garden.layout,
    });
    expect(record().gardenPets![0].meals).toBe(7);
  });
  it('opens the garden the record names, and falls back to classic on nonsense', () => {
    settings.place = 'mine';
    saveNow();
    newPage();
    expect(place.kind).toBe('mine');
    // A link goes before the record.
    newPage('classic');
    expect(place.kind).toBe('classic');
    store({ ...record(), settings: { place: 'moon' } });
    newPage();
    expect([place.kind, settings.place]).toEqual(['classic', 'classic']);
  });
  it('remembers the plot only once it has started', () => {
    expect(openPlace('mine')).toBe(true);
    expect(replace).toHaveBeenCalledWith('/?place=mine');
    newPage('mine');
    // A save before that, or none at all because the browser gave up.
    saveNow();
    expect(record().settings.place).toBe('classic');
    newPage();
    expect(place.kind).toBe('classic');
    newPage('mine');
    rememberPlace();
    newPage();
    expect(place.kind).toBe('mine');
  });
  it('goes back to the classic garden, and stays there', () => {
    newPage('mine');
    rememberPlace();
    pets[0].meals = 7;
    backToClassic();
    expect(replace).toHaveBeenCalledWith('/?place=classic');
    expect(record().gardenPets![0].meals).toBe(7);
    newPage();
    expect(place.kind).toBe('classic');
  });
  it('goes back to the classic garden from a plot that cannot run, even when nothing can be saved', () => {
    newPage('mine');
    rememberPlace();
    refuse();
    expect(openPlace('classic')).toBe(false);
    expect(replace).not.toHaveBeenCalled();
    expect(settings.place).toBe('mine');
    backToClassic();
    expect(replace).toHaveBeenCalledWith('/?place=classic');
  });
  it('opens the plot of a link when storage is blocked', () => {
    vi.stubGlobal('localStorage', {});
    newPage('mine');
    expect(place.kind).toBe('mine');
    expect(saveNow()).toBe(false);
  });
});

describe('the second copy of the garden', () => {
  /** What a page of version 2 leaves behind: it knows nothing of a second garden. */
  const oldTabSaves = () => {
    const save = record(),
      known = { ...save.settings, place: undefined, gardenFishN: undefined };
    store({ ...save, settings: known, version: 2, garden: undefined, gardenPets: undefined });
  };
  function build() {
    newPage('mine');
    setLayout(planted());
    pets[0].meals = 7;
    saveNow();
    return { garden: garden.layout, gardenPets: pets.map((p) => ({ ...p })) };
  }
  it('brings back a garden that a page of version 2 has dropped', () => {
    const mine = build();
    newPage('classic');
    oldTabSaves();
    newPage('classic');
    saveNow();
    expect(record()).toMatchObject(mine);
    oldTabSaves();
    newPage('mine');
    expect(garden.layout).toEqual(mine.garden);
    expect(pets).toEqual(mine.gardenPets);
  });
  it('is not read while the record has a garden', () => {
    build();
    const theirs = planted(6);
    store({ ...record(), garden: theirs });
    newPage('mine');
    expect(garden.layout).toEqual(theirs);
  });
  it.each(['{broken', 'null', '5', '{"garden":{"water":7},"gardenPets":"x"}'])('does no harm when it is %s', (text) => {
    const mine = build();
    newPage('classic');
    memory.set('koi-niwa-garden', text);
    oldTabSaves();
    // What this page has read is still good.
    saveNow();
    expect(record()).toMatchObject(mine);
    memory.set('koi-niwa-garden', text);
    oldTabSaves();
    newPage('mine');
    expect(garden.layout.items).toEqual([]);
    expect(pets).toEqual(firstPets());
  });
  it('may fail without failing the save, and comes after the record', () => {
    newPage('mine');
    const { setItem } = localStorage,
      asked: string[] = [];
    localStorage.setItem = (key, text) => {
      asked.push(key);
      if (key !== SAVE_KEY) throw new Error('full');
      setItem(key, text);
    };
    setLayout(planted());
    expect(saveNow()).toBe(true);
    expect(record().garden).toEqual(garden.layout);
    expect(asked).toEqual([SAVE_KEY, 'koi-niwa-garden']);
  });
  it('is not made before there is a garden', () => {
    saveNow();
    expect([...memory.keys()]).toEqual([SAVE_KEY]);
  });
  it('is kept when a file without a garden is imported, and replaced by the garden of a file', async () => {
    const mine = build();
    newPage('classic');
    oldTabSaves();
    newPage('classic');
    await importSave(fileOf({ app: 'koi-niwa', version: 2, pets: [] }));
    expect(record()).toMatchObject(mine);
    newPage('classic');
    const theirs = { ...mine.garden, items: [] };
    await importSave(fileOf({ app: 'koi-niwa', version: 3, pets: [], garden: theirs }));
    oldTabSaves();
    newPage('mine');
    expect(garden.layout).toEqual(theirs);
    expect(pets).toEqual(mine.gardenPets);
  });
});

describe('importing', () => {
  /** The record of another device with a garden. This page then starts with nothing stored. */
  function fromElsewhere() {
    newPage('mine');
    setLayout(planted());
    pets[0].meals = 21;
    settings.gardenFishN = 8;
    rememberPlace();
    const save = record();
    memory.clear();
    newPage();
    return save;
  }
  it('imports the garden of a file while the classic garden is open', async () => {
    const save = fromElsewhere();
    await importSave(fileOf(save));
    newPage('mine');
    expect(garden.layout).toEqual(save.garden);
    expect(pets).toEqual(save.gardenPets);
    expect(settings.gardenFishN).toBe(8);
  });
  it('opens the garden the file was saved in, but only remembers the plot once it has started', async () => {
    await uploadSave(fileOf(fromElsewhere()));
    expect(replace).toHaveBeenCalledWith('/?place=mine');
    newPage();
    expect(place.kind).toBe('classic');
  });
  it.each([1, 2, 3])('imports a version %i file without a garden and keeps the one stored', async (version) => {
    newPage('mine');
    applySettings();
    // Not saved yet: the last edit must not be lost either.
    setLayout(planted());
    pets[0].meals = 33;
    settings.gardenFishN = 14;
    const file = { app: 'koi-niwa', version, settings: { theme: 'winter' }, pets: [{ name: 'Taro', meals: 4 }] };
    await importSave(
      fileOf(
        version < 3 ? file : { ...file, settings: { ...DEFAULTS, theme: 'winter' }, garden: null, gardenPets: null },
      ),
    );
    expect(record()).toMatchObject({
      version: SAVE_VERSION,
      garden: garden.layout,
      settings: { theme: 'winter', gardenFishN: 14, cat: true },
    });
    expect(record().gardenPets![0].meals).toBe(33);
    expect(record().pets[0]).toMatchObject({ name: 'Taro', meals: 4 });
    // A classic fish the file leaves out does not become one of the plot.
    pets[1].name = 'Momo';
    expect(record().pets[1]).toEqual(firstPets()[1]);
    // The file is all about the classic garden, so that is what opens.
    newPage();
    expect([place.kind, pets[0].name]).toEqual(['classic', 'Taro']);
  });
  it('takes a garden and its fish from a file separately', async () => {
    const save = fromElsewhere();
    await importSave(fileOf(save));
    newPage('mine');
    const fish = firstPets().map((p) => ({ ...p, meals: 50 }));
    await importSave(fileOf({ ...save, garden: 'damaged', gardenPets: fish }));
    expect(record()).toMatchObject({ garden: save.garden, gardenPets: fish });
    newPage('mine');
    const other = planted(9);
    await importSave(fileOf({ ...save, garden: other, gardenPets: null }));
    expect(record()).toMatchObject({ garden: other, gardenPets: fish });
  });
  it('imports a version 1 file with the days of its book, also after a reload', async () => {
    book.owl = '2026-01-01';
    await importSave(
      fileOf({ app: 'koi-niwa', version: 1, pets: [], book: { frog: { d: '2026-12-28', n: 3 }, cat: null } }),
    );
    for (let reload = 0; reload < 2; reload++) {
      newPage();
      expect(book).toEqual({ frog: '2026-12-28' });
      saveNow();
    }
  });
  it.each([true, false])('keeps the sound setting of this device: %s', async (sound) => {
    settings.sound = sound;
    await importSave(fileOf({ app: 'koi-niwa', version: 3, pets: [], settings: { sound: !sound } }));
    expect(record().settings.sound).toBe(sound);
  });
  it('imports a garden, and nothing saved later replaces it before the page loads', async () => {
    const save = fromElsewhere();
    saveSoon();
    await importSave(fileOf(save));
    const imported = memory.get(SAVE_KEY);
    expect(record()).toEqual({
      ...save,
      savedAt: expect.any(String) as string,
      settings: { ...save.settings, place: 'classic' },
    });
    pets[0].meals = 99;
    saveSoon();
    flushSave();
    saveNow();
    expect(memory.get(SAVE_KEY)).toBe(imported);
  });
  it('changes nothing when the file cannot be stored, and goes on saving', async () => {
    const save = fromElsewhere();
    saveNow();
    const before = memory.get(SAVE_KEY),
      { setItem } = localStorage;
    refuse();
    await expect(importSave(fileOf(save))).rejects.toThrow('full');
    expect(leavePage()).toBe(false);
    expect(memory.get(SAVE_KEY)).toBe(before);
    localStorage.setItem = setItem;
    pets[0].meals = 99;
    expect(saveNow()).toBe(true);
    expect(record().pets[0].meals).toBe(99);
  });
});

it('writes when the page is left, and nothing after that', () => {
  pets[0].meals = 5;
  expect(leavePage()).toBe(true);
  pets[0].meals = 6;
  saveSoon();
  flushSave();
  expect(leavePage()).toBe(true);
  expect(record().pets[0].meals).toBe(5);
});
