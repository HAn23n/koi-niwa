import { beforeEach, describe, expect, it, vi } from 'vitest';
import { book } from '@/domain/book';
import { closePlot, openPlot } from '@/domain/garden/plot';
import { pets } from '@/domain/pets';
import { DEFAULTS, settings } from '@/domain/settings';
import {
  exportSave,
  importSave,
  InvalidSaveError,
  loadSave,
  migrate,
  SAVE_KEY,
  SAVE_VERSION,
  saveNow,
  saveTier,
} from '@/services/storage';

const memory = new Map<string, string>();
beforeEach(() => {
  closePlot();
  memory.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
    removeItem: (k: string) => void memory.delete(k),
  });
  Object.assign(settings, DEFAULTS);
  pets.forEach((p) => (p.meals = 0));
  for (const id of Object.keys(book) as (keyof typeof book)[]) delete book[id];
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
    expect(pets[0].meals).toBe(77);
    expect(settings.coat).toBe('calico');
  });
  it.each([
    ['not json', 'hello'],
    ['another app', '{"app":"x","version":1,"pets":[]}'],
    ['no fish', '{"app":"koi-niwa","version":1}'],
    ['too large', ' '.repeat(300_000)],
  ])('refuses a file with %s and changes nothing', async (_, text) => {
    pets[0].meals = 9;
    await expect(importSave(new Blob([text]))).rejects.toBeInstanceOf(InvalidSaveError);
    expect(pets[0].meals).toBe(9);
  });
});

it('starts the new plot with fish of its own', () => {
  pets[0].name = 'Taro';
  pets[0].meals = 42;
  saveNow();
  pets[0].name = 'fresh';
  pets[0].meals = 0;
  openPlot();
  loadSave();
  expect(pets[0]).toMatchObject({ name: 'fresh', meals: 0 });
  closePlot();
  loadSave();
  expect(pets[0]).toMatchObject({ name: 'Taro', meals: 42 });
});
it('never writes over the classic garden from the new plot', () => {
  saveNow();
  saveTier(1);
  const before = new Map(memory);
  openPlot();
  settings.theme = 'winter';
  pets[0].meals = 50;
  saveNow();
  saveTier(2);
  closePlot();
  expect(new Map(memory)).toEqual(before);
});
