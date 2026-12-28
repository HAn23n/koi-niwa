/**
 * A squirrel that runs out along the corner branch and back. It comes only while the kingfishers are elsewhere and
 * scurries off as soon as they head home. Asleep at night, and indoors in the rain.
 */
import { birdPair } from '@/domain/animals/birdPair';
import { PAIR_PERCH } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { rand } from '@/shared/math';

/** Points along the top of the branch, from the trunk outwards. */
const [x, y, z] = PAIR_PERCH;
export const SQUIRREL_PATH = [
  [2.8, 0.6, -4.13],
  [x + 0.3, y + 0.028, z - 0.06],
  [x - 0.02, y + 0.012, z + 0.01],
];

export const squirrel = {
  st: 'gone' as 'gone' | 'out' | 'sit' | 'back',
  /** Where along the path, 0 at the trunk. */
  s: 0,
  stay: 0,
};

export function resetSquirrel() {
  Object.assign(squirrel, { st: 'gone', s: 0, stay: 0 });
}

const taken = () => settings.birdPair && birdPair.at === 'branch' && birdPair.st !== 'gone';
const sheltering = () => light.night > 0.4 || world.raining;

export const squirrelGuest = {
  ready: () => settings.squirrel && !taken() && !sheltering(),
  here: () => settings.squirrel && squirrel.st !== 'gone',
  visit: () => void Object.assign(squirrel, { st: 'out', s: 0 }),
};

export function stepSquirrel(dt: number) {
  const q = squirrel;
  if (!settings.squirrel) {
    q.st = 'gone';
    return;
  }
  if (q.st === 'gone') return;
  const hurry = taken() || sheltering();
  if (hurry) q.st = 'back';
  if (q.st === 'out') {
    q.s = Math.min(1, q.s + dt * 0.55);
    if (q.s === 1) Object.assign(q, { st: 'sit', stay: rand(6, 14) });
  } else if (q.st === 'sit') {
    q.stay -= dt;
    if (q.stay < 0) q.st = 'back';
  } else {
    q.s = Math.max(0, q.s - dt * (hurry ? 1.6 : 0.6));
    if (q.s === 0) q.st = 'gone';
  }
}
