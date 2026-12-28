/** Collection book: moments the player has seen, with the first date and a count. */
import { butts, flies } from '@/domain/animals/insects';
import { cam } from '@/domain/camera';
import { drift } from '@/domain/leaves';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';

export const BOOK = [
  'bird',
  'turtle',
  'frog',
  'cat',
  'paw',
  'fry',
  'fly',
  'butt',
  'firefly',
  'moon',
  'bolt',
  'petal',
  'maple',
  'snow',
  'wish',
  'dive',
  'calm',
] as const;
export type BookId = (typeof BOOK)[number];
export interface BookEntry {
  d: string;
  n: number;
}
export type Book = Partial<Record<BookId, BookEntry>>;
export const book: Book = {};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function found(id: BookId) {
  const entry = book[id];
  if (entry) entry.n++;
  else book[id] = { d: today(), n: 1 };
  emit('found', id, !entry);
}

export function parseBook(raw: unknown): Book {
  const out: Book = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of BOOK) {
    const v = (raw as Record<string, { d?: unknown; n?: unknown }>)[id];
    if (
      v &&
      typeof v.d === 'string' &&
      /^\d{4}-\d{2}-\d{2}/.test(v.d) &&
      typeof v.n === 'number' &&
      Number.isFinite(v.n)
    )
      out[id] = { d: v.d.slice(0, 10), n: Math.max(1, v.n | 0) };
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
  hold('bolt', world.flash > 0.1, dt, 0.01);
  hold('petal', drift.gust > 0.6 && settings.theme === 'sakura', dt, 1);
  hold('maple', drift.gust > 0.6 && settings.theme === 'autumn', dt, 1);
  hold('snow', settings.theme === 'winter' && settings.leaves > 0.05, dt, 3);
}
