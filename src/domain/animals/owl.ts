/**
 * An owl that calls in on dry nights: it glides out of the dark, sits for a while looking about, hoots, and is off
 * again before long. The corner branch is its favourite place; every other visit it tries another one.
 */
import { viewport } from '@/domain/camera';
import { PAIR_PERCH, SHISHI, TORII, TORO, toriiPoint } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';
import { type Vec, mix, mix3, rand, smoothstep, wrapAngle } from '@/shared/math';

export type OwlSpot = 'branch' | 'gate' | 'lantern' | 'bamboo';

/** Above the edge of the picture, behind the leaves. */
const AWAY = [0.9, 1.75, -4.5];
/** Seconds a flight takes. */
const FLIGHT = 2.6;
/** It looks out of the picture, towards us. */
const FACING = Math.PI / 2;

/** An upright phone shows only the middle of the garden, and the kingfishers sleep on the lantern there. */
const narrow = () => viewport.rect[2] < 0.6;

/** Where its feet rest. On the branch it keeps beside the kingfishers, by the trunk if the picture reaches that far. */
export function owlSpot(spot: OwlSpot): Vec {
  if (spot === 'gate') return toriiPoint(-0.08, TORII[1] + 0.006);
  if (spot === 'lantern') return [TORO[0], 0.43, TORO[1] + 0.01];
  if (spot === 'bamboo') return [SHISHI[0] - 0.3, 0.535, SHISHI[1] - 0.045];
  const [x, y, z] = PAIR_PERCH;
  if (!settings.birdPair) return [x, y, z];
  return viewport.rect[0] + viewport.rect[2] > 0.975 ? [x + 0.37, y - 0.005, z - 0.09] : [x - 0.19, y, z + 0.01];
}

function spots() {
  const list: OwlSpot[] = narrow() ? [] : ['branch'];
  if (settings.torii) list.push('gate');
  if (settings.toro && !(settings.birdPair && narrow())) list.push('lantern');
  if (settings.shishi && !list.length) list.push('bamboo');
  return list;
}

export const owl = {
  st: 'gone' as 'gone' | 'in' | 'sit' | 'out',
  /** The perch it is on, is flying to, or was on last. */
  at: null as OwlSpot | null,
  /** Progress of a flight, 0..1. */
  k: 0,
  /** Time left on the perch. */
  stay: 0,
  /** Where it is looking, as a turn from straight ahead. */
  look: 0,
  goal: 0,
  /** Time left with the eyes shut. */
  blink: 0,
  t: 2,
  hoot: 6,
};

export function resetOwl() {
  Object.assign(owl, { st: 'gone', at: null, k: 0, stay: 0, look: 0, goal: 0, blink: 0, t: 2, hoot: 6 });
}

export const owlOut = () => settings.owl && owl.st !== 'gone';
const awake = () => light.night > 0.5 && !world.raining;

/** Where it is, which way it faces, how far it leans into the flight (0 = sitting) and how high its wings are. */
export function owlPose() {
  const perch = owlSpot(owl.at ?? 'branch');
  if (owl.st === 'sit') return { p: perch, yaw: FACING, lean: 0, wings: 0 };
  // Landing and leaving follow the same path, measured from the perch.
  const u = owl.st === 'in' ? 1 - owl.k : owl.k,
    far = u ** 1.35,
    p = mix3(perch, AWAY, far),
    sign = owl.st === 'in' ? -1 : 1,
    way = Math.atan2(sign * (AWAY[2] - perch[2]), sign * (AWAY[0] - perch[0])),
    glide = smoothstep(0.35, 0.6, u) * smoothstep(0.95, 0.7, u);
  // It drops a little when it leaves, and swoops up to land.
  p[1] -= 0.16 * Math.sin(Math.min(1, far * 1.6) * Math.PI) * (1 - far);
  return {
    p,
    yaw: FACING + wrapAngle(way - FACING) * smoothstep(0.04, 0.3, u),
    lean: smoothstep(0, 0.28, u),
    wings: mix(0.3 + 0.75 * Math.sin(world.time * 15), 0.18, glide),
  };
}

/** The branch first, and then again after every visit elsewhere. */
function nextSpot(): OwlSpot | null {
  const list = spots(),
    others = list.filter((s) => s !== owl.at);
  if (others.includes('branch')) return 'branch';
  return others[(Math.random() * others.length) | 0] ?? list[0] ?? null;
}

export const owlGuest = {
  ready: () => settings.owl && awake() && nextSpot() !== null,
  here: owlOut,
  visit: () => void Object.assign(owl, { st: 'in', at: nextSpot(), k: 0, look: 0, goal: 0, blink: 0 }),
};

export function stepOwl(dt: number) {
  const o = owl;
  if (!settings.owl) o.st = 'gone';
  if (o.st === 'gone') return;
  if (o.st !== 'sit') {
    o.k = Math.min(1, o.k + dt / FLIGHT);
    if (o.k < 1) return;
    if (o.st === 'in') Object.assign(o, { st: 'sit', stay: rand(16, 28), hoot: rand(3, 7), t: 1.5 });
    else o.st = 'gone';
    return;
  }
  o.stay -= dt;
  // Things in the garden can be switched off under its feet.
  if (o.stay < 0 || !awake() || !o.at || !spots().includes(o.at)) {
    Object.assign(o, { st: 'out', k: 0, blink: 0 });
    return;
  }
  o.t -= dt;
  if (o.t < 0) {
    o.t = rand(1.5, 4);
    if (Math.random() < 0.55) o.blink = 0.18;
    else o.goal = rand(-0.9, 0.9);
  }
  o.blink = Math.max(0, o.blink - dt);
  o.look += (o.goal - o.look) * (1 - Math.exp(-dt * 4));
  o.hoot -= dt;
  if (o.hoot < 0) {
    o.hoot = rand(12, 20);
    emit('hoot', owlSpot(o.at)[0]);
  }
}
