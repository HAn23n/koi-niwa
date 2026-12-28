/**
 * Who calls in, and when. The rabbit, the squirrel, the ducks and the owl take turns: one at a time, with a quiet
 * spell in between, so that a visit stays something to notice. Each of them knows how to come and go by itself.
 */
import { duckGuest } from '@/domain/animals/ducks';
import { owlGuest } from '@/domain/animals/owl';
import { rabbitGuest } from '@/domain/animals/rabbit';
import { squirrelGuest } from '@/domain/animals/squirrel';
import { settings } from '@/domain/settings';
import { rand } from '@/shared/math';

const GUESTS = { rabbit: rabbitGuest, squirrel: squirrelGuest, ducks: duckGuest, owl: owlGuest };
type Guest = keyof typeof GUESTS;
const names = Object.keys(GUESTS) as Guest[];

/** Few animals are about in winter. */
const quietSpell = () => (settings.theme === 'winter' ? rand(40, 90) : rand(14, 30));

export const visits = {
  /** Seconds until the next one may come. */
  quiet: rand(6, 12),
  last: null as Guest | null,
  /** Somebody who was just switched on: comes next, without waiting for a turn. */
  called: null as Guest | null,
};
const wasOn: Partial<Record<Guest, boolean>> = {};

export function resetVisits() {
  Object.assign(visits, { quiet: rand(6, 12), last: null, called: null });
  for (const n of names) delete wasOn[n];
}

function invite(name: Guest) {
  GUESTS[name].visit();
  Object.assign(visits, { last: name, called: null, quiet: quietSpell() });
}

export function stepVisits(dt: number) {
  for (const n of names) {
    if (settings[n] && wasOn[n] === false) visits.called = n;
    wasOn[n] = settings[n];
  }
  const { called } = visits;
  if (called && !settings[called]) visits.called = null;
  else if (called && !GUESTS[called].here() && GUESTS[called].ready()) return invite(called);

  if (names.some((n) => GUESTS[n].here())) return;
  visits.quiet -= dt;
  if (visits.quiet > 0) return;
  const ready = names.filter((n) => GUESTS[n].ready()),
    others = ready.filter((n) => n !== visits.last),
    from = others.length ? others : ready;
  if (from.length) invite(from[(Math.random() * from.length) | 0]);
}
