/**
 * A rabbit that lives in the bushes behind the bridge. It creeps out from under the leaves, looks over the edge of
 * the planks, hops up, nibbles for a while and slips back in. Not at night or in the rain.
 */
import { DECK_Y, deckPoint } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { mix, mix3, rand, smoothstep } from '@/shared/math';

/** Under the leaves, at the foot of the bridge with its head above the edge, and on the planks. */
const HIDDEN = [...deckPoint(0.92, -0.75)];
HIDDEN[1] = -0.12;
const PEEK = [...deckPoint(0.89, -0.2)];
PEEK[1] = 0.05;
export const RABBIT_SPOT = deckPoint(0.8, 0.66);

/** Seconds from the bush to the bridge, and the shares of them after which it is up and has looked about. */
const TRIP = 4.6;
const UP = 0.16;
const LOOKED = 0.44;
/** Short hops, with a rest after each. */
const HOPS = 3;
const REST = 0.4;
/** Which way it looks while it sits: over the water, half turned to us. */
const FACING = 2.65;

export const rabbit = {
  st: 'gone' as 'gone' | 'in' | 'sit' | 'out',
  /** Progress of a trip, 0..1. */
  k: 0,
  stay: 0,
  /** 0 = head up, 1 = head down to nibble. */
  nibble: 0,
  t: 0,
};

const sheltering = () => light.night > 0.4 || world.raining;

export const rabbitGuest = {
  ready: () => settings.rabbit && !sheltering(),
  here: () => settings.rabbit && rabbit.st !== 'gone',
  visit: () => void Object.assign(rabbit, { st: 'in', k: 0 }),
};

export function resetRabbit() {
  Object.assign(rabbit, { st: 'gone', k: 0, stay: 0, nibble: 0, t: 0 });
}

/** Where it is, how high it hops (0..1) and which way it looks. */
export function rabbitPose() {
  const { st, k } = rabbit,
    coming = st === 'in',
    u = coming ? k : 1 - k,
    way = Math.atan2(RABBIT_SPOT[2] - PEEK[2], RABBIT_SPOT[0] - PEEK[0]) + (coming ? 0 : Math.PI);
  if (st === 'sit') return { p: RABBIT_SPOT, hop: 0, yaw: FACING };
  if (u < LOOKED) return { p: mix3(HIDDEN, PEEK, smoothstep(0, UP, u)), hop: 0, yaw: coming ? 2 : way };
  const h = (u - LOOKED) / (1 - LOOKED),
    hops = Math.min(HOPS - 1, Math.floor(h * HOPS)),
    air = Math.min(1, (h * HOPS - hops) / (1 - REST)),
    p = mix3(PEEK, RABBIT_SPOT, (hops + smoothstep(0, 1, air)) / HOPS),
    turned = smoothstep(1, 0.8, h);
  // The first one takes it up onto the planks.
  p[1] = hops ? DECK_Y : mix(PEEK[1], DECK_Y, smoothstep(0, 0.6, air));
  return { p, hop: Math.sin(air * Math.PI), yaw: mix(FACING, way, turned) };
}

/** A tap sends it home. */
export function rabbitTap() {
  if (rabbit.st !== 'sit') return;
  rabbit.st = 'out';
  rabbit.k = 0;
}

export function stepRabbit(dt: number) {
  const r = rabbit;
  if (!settings.rabbit) {
    r.st = 'gone';
    return;
  }
  if (r.st === 'gone') return;
  if (r.st === 'sit') {
    r.stay -= dt;
    r.t -= dt;
    if (r.t < 0) r.t = rand(1.5, 4);
    const down = r.t > 1.2 ? 1 : 0;
    r.nibble += Math.sign(down - r.nibble) * Math.min(Math.abs(down - r.nibble), dt * 2.5);
    if (r.stay < 0 || sheltering()) Object.assign(r, { st: 'out', k: 0 });
    return;
  }
  // It does not stop to look about on its way home.
  const u = 1 - r.k,
    dawdling = r.st === 'out' && u > UP && u < LOOKED;
  r.k = Math.min(1, r.k + (dt / TRIP) * (dawdling ? 6 : 1));
  r.nibble = 0;
  if (r.k < 1) return;
  if (r.st === 'in') Object.assign(r, { st: 'sit', stay: rand(14, 26) });
  else r.st = 'gone';
}
