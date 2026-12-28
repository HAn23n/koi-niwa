/**
 * Two kingfishers that keep company. They move between their branch and the bridge, leave for a while and come back,
 * and now and then lean their necks together and chatter. At night and in the rain they stay on the branch.
 */
import { viewport } from '@/domain/camera';
import { PAIR_PERCH, TORO, deckPoint } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';
import { clamp, rand } from '@/shared/math';

export type PairSpot = 'branch' | 'bridge' | 'away';

/** Where their feet rest. 'away' is beyond the edge of the picture. */
const SPOTS: Record<PairSpot, number[]> = {
  branch: PAIR_PERCH,
  bridge: deckPoint(0.13, 0.86),
  away: [4.3, 1.7, -4.6],
};
/** An upright phone shows only the middle of the garden: there they make their home on the stone lantern. */
const narrow = () => viewport.rect[2] < 0.6;
export const pairSpot = (spot: PairSpot) => (spot === 'branch' && narrow() ? [TORO[0], 0.4, TORO[1]] : SPOTS[spot]);

/** Seconds a flight takes, and how far behind the second bird sets off, as a share of it. */
const FLIGHT = 1.9;
export const PAIR_LAG = 0.2;

export const birdPair = {
  st: 'sit' as 'sit' | 'fly' | 'gone',
  /** The spot they are on, or are flying to. */
  at: 'branch' as PairSpot,
  from: 'branch' as PairSpot,
  /** Progress of a flight, from 0 to 1 + PAIR_LAG when the second bird has landed too. */
  k: 0,
  /** Time left on the spot, or out of sight. */
  stay: rand(25, 45),
  /** 0 = sitting apart, 1 = necks together. */
  lean: 0,
  /** Where each one is looking, as an offset from straight ahead. */
  look: [0, 0],
  /** Whether they are cuddling now. */
  close: false,
  t: rand(3, 8),
};

export function resetBirdPair() {
  Object.assign(birdPair, { st: 'sit', at: 'branch', from: 'branch', k: 0, lean: 0, close: false, look: [0, 0] });
  birdPair.stay = rand(25, 45);
  birdPair.t = rand(3, 8);
}

const resting = () => world.raining || light.night > 0.4;
/** In the cold they mostly stay out of sight, and only call in now and then. */
const cold = () => settings.theme === 'winter';
const chirp = () => {
  if (!resting()) emit('chirp', pairSpot(birdPair.at)[0]);
};

function takeOff(to: PairSpot) {
  chirp();
  Object.assign(birdPair, { st: 'fly', from: birdPair.at, at: to, k: 0, lean: 0, close: false });
}

export function stepBirdPair(dt: number) {
  const p = birdPair;
  if (!settings.birdPair) return;
  if (p.st === 'fly') {
    p.k += dt / FLIGHT;
    if (p.k < 1 + PAIR_LAG) return;
    p.st = p.at === 'away' ? 'gone' : 'sit';
    // The branch is home; the bridge is only a short call.
    p.stay =
      p.at === 'away'
        ? cold()
          ? rand(60, 150)
          : rand(8, 20)
        : p.at === 'bridge' || cold()
          ? rand(5, 10)
          : rand(25, 45);
    p.t = rand(2, 6);
    return;
  }
  p.stay -= dt;
  if (p.st === 'gone') {
    if (p.stay < 0 || resting()) takeOff('branch');
    return;
  }
  // Bad weather or dusk sends them home; otherwise they move on when they have sat long enough.
  if (resting()) {
    if (p.at !== 'branch') takeOff('branch');
  } else if (p.stay < 0) {
    // The bridge is out of sight on a narrow screen.
    const others = (['branch', 'bridge', 'away'] as const).filter((s) => s !== p.at && !(s === 'bridge' && narrow()));
    takeOff(cold() && p.at !== 'away' ? 'away' : others[(Math.random() * others.length) | 0]);
    return;
  }
  p.t -= dt;
  if (p.t < 0) {
    p.close = !p.close;
    p.t = p.close ? rand(5, 9) : rand(4, 11);
    if (p.close) chirp();
  }
  p.lean = clamp(p.lean + (p.close ? dt : -dt) * 0.8, 0, 1);
  for (let i = 0; i < 2; i++) if (!p.close && Math.random() < dt * 0.6) p.look[i] = rand(-0.7, 0.7);
}
