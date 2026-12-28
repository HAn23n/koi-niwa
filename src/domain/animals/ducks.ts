/**
 * A mother duck with her ducklings in a line behind her. They swim in from beyond the left edge of the picture,
 * paddle around the pond for a while and leave the same way. They stay away at night and in winter.
 */
import { viewport } from '@/domain/camera';
import { clearance, randomSpot } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { clamp, mix, rand, wrapAngle } from '@/shared/math';
import { IMG_W, toPix, toWorld } from '@/shared/projection';

export interface Duck {
  x: number;
  z: number;
  yaw: number;
}

/** The first is the mother. */
export const ducks: Duck[] = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, yaw: 0 }));

/** The water beyond the edge, further along it, and the first open water inside. */
const OUTSIDE = toWorld(-200, 1000);
const BEYOND = toWorld(-200, 1290);
const INSIDE = toWorld(260, 965);
/** Around the headland on the left, for those who start home from behind it. */
const AROUND = toWorld(560, 700);
const SPEED = 0.13;

export const duckTrip = {
  /** 'home' is on the way back to the opening, 'out' has passed it. */
  st: 'gone' as 'gone' | 'in' | 'swim' | 'home' | 'out',
  /** Time left to paddle around. */
  stay: 0,
  goal: INSIDE,
  t: 6,
  /** Which way she is turning to avoid something, 0 if nothing is in the way. */
  turn: 0,
  wake: 0,
  quack: rand(6, 14),
};

export const ducksOut = () => settings.ducks && duckTrip.st !== 'gone';
const sheltering = () => light.night > 0.4 || settings.theme === 'winter';

export const duckGuest = {
  ready: () => settings.ducks && !sheltering(),
  here: ducksOut,
  visit() {
    ducks.forEach((d, i) => {
      [d.x, d.z] = toWorld(-160, 1000 + i * 70);
      d.yaw = -Math.PI / 2;
    });
    Object.assign(duckTrip, { st: 'in', stay: rand(50, 80), goal: INSIDE, quack: rand(6, 14) });
  },
};

/**
 * Free water around a point. The strips that run out of the picture count as shore, and so does the corner under the
 * waterfall: behind that headland they would lose their way home.
 */
function room(x: number, z: number) {
  const [px, py] = toPix(x, 0, z);
  return Math.min(clearance(x, z), (px - mix(60, 260, clamp((900 - py) / 200, 0, 1))) * 0.0025);
}

/** Eases a duck that has strayed too near an edge back towards open water. */
function keepAfloat(d: Duck) {
  for (let i = 0; i < 6 && room(d.x, d.z) < 0.12; i++) {
    const e = 0.02,
      gx = room(d.x + e, d.z) - room(d.x - e, d.z),
      gz = room(d.x, d.z + e) - room(d.x, d.z - e),
      g = Math.hypot(gx, gz) || 1;
    d.x += (gx / g) * 0.02;
    d.z += (gz / g) * 0.02;
  }
}

/** Somewhere on the water, in the part of the garden that this screen shows if possible. */
function newGoal() {
  const [left, , width] = viewport.rect;
  for (let i = 0; i < 12; i++) {
    duckTrip.goal = randomSpot() as [number, number];
    const x = toPix(duckTrip.goal[0], 0, duckTrip.goal[1])[0] / IMG_W;
    if (x > left && x < left + width) break;
  }
  duckTrip.t = rand(9, 18);
}

export function quack() {
  duckTrip.quack = rand(12, 30);
  emit('quack', ducks[0].x);
}

function plan(dt: number) {
  const s = duckTrip,
    [mother] = ducks,
    there = Math.hypot(mother.x - s.goal[0], mother.z - s.goal[1]) < 0.25;
  s.stay -= dt;
  s.t -= dt;
  if (s.st === 'in' && there) {
    s.st = 'swim';
    newGoal();
  } else if (s.st === 'swim') {
    if (s.stay < 0 || sheltering()) Object.assign(s, { st: 'home', goal: INSIDE });
    else if (there || s.t < 0) newGoal();
  } else if (s.st === 'home') {
    const [px, py] = toPix(mother.x, 0, mother.z);
    if (s.goal === INSIDE && there) Object.assign(s, { st: 'out', goal: OUTSIDE });
    else s.goal = px < 520 && py < 640 ? AROUND : s.goal === AROUND && !there ? AROUND : INSIDE;
  } else if (s.st === 'out') {
    if (there) s.goal = BEYOND;
    if (ducks.every((d) => toPix(d.x, 0, d.z)[0] < -50)) s.st = 'gone';
  }
}

export function stepDucks(dt: number) {
  const s = duckTrip,
    [mother] = ducks;
  if (!settings.ducks) s.st = 'gone';
  if (s.st === 'gone') return;
  plan(dt);
  s.quack -= dt;
  if (world.raining) s.quack = Math.max(s.quack, 5);
  if (s.quack < 0) quack();
  // The way in and out is straight, along the edge of the water; everywhere else they keep clear of things.
  const open = s.st === 'swim' || s.st === 'home';
  let want = Math.atan2(s.goal[1] - mother.z, s.goal[0] - mother.x);
  const ahead = (a: number) => room(mother.x + Math.cos(a) * 0.3, mother.z + Math.sin(a) * 0.3);
  // Once she turns away from something she keeps turning the same way, or she would dither in a corner.
  if (open && ahead(mother.yaw) < 0.15) s.turn ||= ahead(mother.yaw + 0.9) > ahead(mother.yaw - 0.9) ? 1 : -1;
  else s.turn = 0;
  if (s.turn) want = mother.yaw + 1.4 * s.turn;
  mother.yaw += clamp(wrapAngle(want - mother.yaw), -1.3 * dt, 1.3 * dt);
  mother.x += Math.cos(mother.yaw) * SPEED * dt;
  mother.z += Math.sin(mother.yaw) * SPEED * dt;
  // Each duckling keeps a short distance behind the one in front.
  for (let i = 1; i < ducks.length; i++) {
    const d = ducks[i],
      lead = ducks[i - 1],
      gap = i === 1 ? 0.24 : 0.15,
      dx = lead.x - d.x,
      dz = lead.z - d.z,
      far = Math.hypot(dx, dz);
    if (far < 1e-4) continue;
    d.yaw += clamp(wrapAngle(Math.atan2(dz, dx) - d.yaw), -4 * dt, 4 * dt);
    if (far > gap) {
      const step = Math.min(far - gap, SPEED * 2.2 * dt);
      d.x += (dx / far) * step;
      d.z += (dz / far) * step;
    }
  }
  if (open) ducks.forEach(keepAfloat);
  s.wake -= dt;
  if (s.wake < 0) {
    s.wake = 0.22;
    ducks.forEach((d, i) => ripple(d.x, d.z, i ? 0.016 : 0.032, i ? 0.003 : 0.006));
  }
}
