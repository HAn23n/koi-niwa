/** Collection book: moments the player has seen, each stamped once with the day it was first seen. */
import { ducks, duckTrip } from '@/domain/animals/ducks';
import { butts, flies } from '@/domain/animals/insects';
import { owl, owlSpot } from '@/domain/animals/owl';
import { RABBIT_SPOT, rabbit } from '@/domain/animals/rabbit';
import { SQUIRREL_PATH, squirrel } from '@/domain/animals/squirrel';
import { cam, viewport, worldToScreen } from '@/domain/camera';
import { drift } from '@/domain/leaves';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';

/** The pages, in order, with what is on each. */
export const BOOK = {
  friends: ['bird', 'cat', 'paw', 'turtle', 'frog', 'fry'],
  guests: ['rabbit', 'squirrel', 'ducks', 'owl', 'fly', 'butt'],
  sky: ['moon', 'firefly', 'bolt', 'petal', 'maple', 'snow'],
  moments: ['wish', 'boat', 'fireworks', 'dive', 'calm'],
} as const;
export type BookPage = keyof typeof BOOK;
export type BookId = (typeof BOOK)[BookPage][number];
export const BOOK_PAGES = Object.keys(BOOK) as BookPage[];
export const BOOK_IDS: readonly BookId[] = BOOK_PAGES.flatMap((page): readonly BookId[] => BOOK[page]);
/** The day each was first seen, as 2026-12-29. */
export type Book = Partial<Record<BookId, string>>;
export const book: Book = {};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Stamps a moment. Only the first time counts. */
export function found(id: BookId) {
  if (book[id]) return;
  book[id] = today();
  emit('found', id);
}

export function parseBook(raw: unknown): Book {
  const out: Book = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of BOOK_IDS) {
    const day = (raw as Record<string, unknown>)[id];
    if (typeof day === 'string' && /^\d{4}-\d{2}-\d{2}/.test(day)) out[id] = day.slice(0, 10);
  }
  return out;
}

/** How long each moment has been going on; it counts once it lasts. */
const lasting: Partial<Record<BookId, number>> = {};

function hold(id: BookId, on: boolean, dt: number, need: number) {
  const t = on ? (lasting[id] ?? 0) + dt : 0;
  lasting[id] = t;
  if (t >= need && t - dt < need) found(id);
}

/** Guests may call in beyond the edge of a narrow screen. */
function onScreen([x, y, z]: readonly number[]) {
  const [sx, sy] = worldToScreen(x, y, z);
  return sx > 0 && sx < viewport.w && sy > 0 && sy < viewport.h;
}

export function stepBook(dt: number) {
  if (cam.mode === 'under') return;
  const nt = light.night > 0.8 && !world.raining && world.wet < 0.1;
  hold('firefly', nt && settings.fireflies > 0 && settings.theme !== 'winter', dt, 5);
  hold('moon', nt, dt, 5);
  hold(
    'fly',
    flies.some((o) => o.st === 'sit'),
    dt,
    2,
  );
  hold(
    'butt',
    butts.some((o) => o.rest > 0),
    dt,
    2,
  );
  hold('rabbit', settings.rabbit && rabbit.st === 'sit' && onScreen(RABBIT_SPOT), dt, 2);
  hold('squirrel', settings.squirrel && squirrel.st === 'sit' && onScreen(SQUIRREL_PATH[2]), dt, 2);
  hold('ducks', settings.ducks && duckTrip.st === 'swim' && onScreen([ducks[0].x, 0, ducks[0].z]), dt, 2);
  hold('owl', settings.owl && owl.st === 'sit' && !!owl.at && onScreen(owlSpot(owl.at)), dt, 2);
  hold('bolt', world.flash > 0.1, dt, 0.01);
  hold('petal', drift.gust > 0.6 && settings.theme === 'sakura', dt, 1);
  hold('maple', drift.gust > 0.6 && settings.theme === 'autumn', dt, 1);
  hold('snow', settings.theme === 'winter' && settings.leaves > 0.05, dt, 3);
}
