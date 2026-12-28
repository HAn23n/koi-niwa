/** Turtle: basks, hides in its shell, dives, swims about and climbs back. */
import { found } from '@/domain/book';
import { ROCK, randomSpot, shoreDist, swimDist } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, clamp, mix, rand, wrapAngle } from '@/shared/math';

type TurtleState = 'bask' | 'hide' | 'slide' | 'swim' | 'climb';

export const turtle = {
  st: 'bask' as TurtleState,
  t: rand(60, 130),
  e: 1,
  te: 1,
  p: [ROCK[0], 0.078, ROCK[1]],
  yaw: 0.6,
  pit: 0.05,
  ph: 0,
  k: 0,
  goal: null as number[] | null,
  look: 0,
  h: 0,
  splashed: false,
  from: [0, 0, 0],
};

function turtleDive() {
  const t = turtle;
  if (t.st !== 'bask' && t.st !== 'hide') return;
  t.te = 1;
  let a = t.yaw;
  for (let i = 0; i < 30; i++) {
    const q = rand(0, TAU);
    if (shoreDist(ROCK[0] + Math.cos(q) * 0.5, ROCK[1] + Math.sin(q) * 0.5) > 0.3) {
      a = q;
      break;
    }
  }
  Object.assign(t, { st: 'slide', k: 0, yaw: a });
}

export function turtleTap() {
  const t = turtle;
  if (t.st === 'bask') {
    if (Math.random() < 0.3) turtleDive();
    else {
      t.st = 'hide';
      t.te = 0;
      t.h = rand(3.5, 6.5);
    }
  } else if (t.st === 'hide') turtleDive();
}

export function stepTurtle(dt: number) {
  const t = turtle;
  if (!settings.turtle || settings.theme === 'winter') {
    t.st = 'bask';
    t.p = [ROCK[0], 0.078, ROCK[1]];
    return;
  }
  t.e += (t.te - t.e) * Math.min(1, dt * (t.te < t.e ? 14 : 1.6));
  t.look += (Math.sin(world.time * 0.23) * 0.5 + Math.sin(world.time * 0.61) * 0.2 - t.look) * dt;
  t.ph += dt * (t.st === 'swim' ? 4.2 : t.st === 'bask' ? 0 : 7);
  if (t.st === 'bask') {
    t.t -= dt;
    t.p = [ROCK[0], 0.078, ROCK[1]];
    t.pit = 0.05;
    if (t.t < 0) turtleDive();
  } else if (t.st === 'hide') {
    t.h -= dt;
    if (t.h < 0) {
      t.st = 'bask';
      t.te = 1;
    }
  } else if (t.st === 'slide') {
    t.k += dt / 1.5;
    const k = t.k,
      q = k < 0.55 ? (k / 0.55) * 0.17 : 0.17 + ((k - 0.55) / 0.45) * 0.24;
    t.p = [
      ROCK[0] + Math.cos(t.yaw) * q,
      k < 0.55 ? 0.078 - (0.03 * k) / 0.55 : mix(0.048, -0.1, ((k - 0.55) / 0.45) ** 1.4),
      ROCK[1] + Math.sin(t.yaw) * q,
    ];
    t.pit = k < 0.55 ? -0.15 : -0.75;
    if (k >= 0.72 && !t.splashed) {
      t.splashed = true;
      ripple(t.p[0], t.p[2], 0.09, -0.06);
      emit('plop', t.p[0], 0.22);
      found('turtle');
    }
    if (k >= 1) {
      t.splashed = false;
      t.st = 'swim';
      t.t = rand(28, 55);
      t.goal = null;
    }
  } else if (t.st === 'swim') {
    t.t -= dt;
    const back = t.t < 0;
    let g = back ? [ROCK[0] + 0.27, ROCK[1] + 0.1] : t.goal;
    if (!g || (!back && Math.hypot(g[0] - t.p[0], g[1] - t.p[2]) < 0.15)) g = t.goal = randomSpot();
    let dx = g[0] - t.p[0],
      dz = g[1] - t.p[2];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    if (!back || l > 0.35) {
      const e = 0.08,
        x = t.p[0] + Math.cos(t.yaw) * 0.18,
        z = t.p[2] + Math.sin(t.yaw) * 0.18,
        d = swimDist(x, z);
      if (d < 0.2) {
        const gx = swimDist(x + e, z) - swimDist(x - e, z),
          gz = swimDist(x, z + e) - swimDist(x, z - e),
          q = Math.hypot(gx, gz) || 1;
        dx += (gx / q) * (0.2 - d) * 9;
        dz += (gz / q) * (0.2 - d) * 9;
      }
    }
    t.yaw += clamp(wrapAngle(Math.atan2(dz, dx) - t.yaw) * 1.5, -1.1, 1.1) * dt;
    const v = 0.11 + 0.03 * Math.sin(t.ph);
    t.p[0] += Math.cos(t.yaw) * v * dt;
    t.p[2] += Math.sin(t.yaw) * v * dt;
    t.p[1] += (-0.1 + 0.03 * Math.sin(world.time * 0.4) - t.p[1]) * dt;
    t.pit *= 1 - dt;
    if (back && l < 0.16) {
      t.st = 'climb';
      t.k = 0;
      t.from = [...t.p];
    }
  } else {
    t.k += dt / 2.6;
    const k = Math.min(1, t.k),
      e = k * k * (3 - 2 * k);
    t.yaw += wrapAngle(Math.atan2(ROCK[1] - t.from[2], ROCK[0] - t.from[0]) - t.yaw) * dt * 3 * (k < 0.7 ? 1 : 0);
    t.p = [mix(t.from[0], ROCK[0], e), mix(t.from[1], 0.078, Math.min(1, k * 1.5)), mix(t.from[2], ROCK[1], e)];
    t.pit = 0.45 * Math.sin(Math.min(1, k * 1.3) * Math.PI);
    if (t.k >= 1) {
      t.st = 'bask';
      t.t = rand(70, 150);
      t.te = 1;
    }
  }
}

export const turtleSwimming = () => turtle.p[1] < -0.02;
