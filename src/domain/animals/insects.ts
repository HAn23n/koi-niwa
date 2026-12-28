/** Dragonflies, butterflies and fireflies. */
import { flowers } from '@/domain/anchors';
import { frog } from '@/domain/animals/frog';
import { fish } from '@/domain/fish';
import { PADS, deckPoint, padAt } from '@/domain/pond';
import { lotusOn, settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { ripple, world } from '@/domain/world';
import { type Vec, TAU, rand, wrapAngle } from '@/shared/math';

interface Flyer {
  p: number[];
  v: number[];
  t: number;
  yaw: number;
  ph: number;
  seed: number;
}
export interface Dragonfly extends Flyer {
  st: 'fly' | 'sit';
  hov: number[] | null;
  ht: number;
  pid: number;
  at: () => number[];
}
export interface Butterfly extends Flyer {
  goal: number[] | null;
  rest: number;
  fl: number;
  land?: boolean;
}

export const fireflies = Array.from({ length: 80 }, () => ({
  x: rand(-2.5, 2.4),
  y: rand(0.1, 0.95),
  z: rand(-5.1, -2.1),
  a: rand(0, TAU),
  b: rand(0, TAU),
  s: rand(0.12, 0.3),
  f: rand(0.7, 1.5),
}));

/* Perches: lotus flowers, pad edges and bridge corners */
const PERCHES = [
  ...PADS.map((p, i) => () => {
    const q = padAt(i),
      fl = p[3];
    return fl
      ? [q[0] + q[3] * 0.35, fl === 1 ? 0.165 : 0.135, q[2] - q[3] * 0.2]
      : [q[0] + q[3] * 0.55, 0.03, q[2] - q[3] * 0.3];
  }),
  ...[
    [0.03, 0.94],
    [0.13, 0.95],
    [0.54, 0.94],
    [0.4, 0.05],
    [0.62, 0.95],
  ].map((u) => () => {
    const q = deckPoint(u[0], u[1]);
    return [q[0], q[1] + 0.012, q[2]];
  }),
];

export const blocked = (i: number) =>
  i < PADS.length && (!lotusOn() || (i === frog.pad && frog.st !== 'gone' && !PADS[i][3]));

function choosePerch(o: Dragonfly) {
  const L = PERCHES.map((_, i) => i).filter((i) => !blocked(i) && !flies.some((q) => q !== o && q.pid === i));
  o.pid = L[(Math.random() * L.length) | 0] ?? PADS.length;
  o.at = PERCHES[o.pid];
}

export const flies: Dragonfly[] = [];

export const butts: Butterfly[] = [];

const makeFly = (i: number): Dragonfly => {
  const o: Dragonfly = {
    at: () => [0, 0, 0],
    p: [rand(-1.5, 1), 1.2 + i * 0.2, -3.2],
    v: [0, 0, 0],
    st: 'fly',
    t: rand(2, 5),
    yaw: rand(0, TAU),
    hov: null,
    ht: 0,
    ph: i * 2,
    seed: 0,
    pid: -1,
  };
  choosePerch(o);
  return o;
};

const makeButterfly = (i: number): Butterfly => ({
  p: [rand(-2, 2), rand(0.6, 1.1) + i * 0.1, rand(-4.6, -3)],
  v: [0, 0, 0],
  goal: null,
  t: 0,
  yaw: rand(0, TAU),
  ph: rand(0, TAU),
  seed: i % 3 ? 1 : 0,
  rest: 0,
  fl: -1,
});

function apart(l: Flyer[], o: Flyer, dt: number) {
  for (const q of l) {
    if (q === o) continue;
    const d = o.p.map((v: number, i: number) => v - q.p[i]),
      n = Math.hypot(...d);
    if (n < 0.34) {
      const k = ((0.34 - n) / 0.34) * dt * 9;
      if (n < 1e-3) d[0] = 1;
      for (let i = 0; i < 3; i++) o.v[i] += (d[i] / (n || 1)) * k;
    }
  }
}

const seek = (o: Flyer, g: Vec, sp: number, ac: number, dt: number) => {
  const d = g.map((v: number, i: number) => v - o.p[i]),
    l = Math.hypot(...d) || 1,
    m = Math.min(sp, l * 3.2);
  for (let i = 0; i < 3; i++) {
    o.v[i] += ((d[i] / l) * m - o.v[i]) * Math.min(1, dt * ac);
    o.p[i] += o.v[i] * dt;
  }
  return l;
};

export const turn = (o: Flyer, dt: number, k: number) => {
  if (Math.hypot(o.v[0], o.v[2]) > 0.05) o.yaw += wrapAngle(Math.atan2(o.v[2], o.v[0]) - o.yaw) * Math.min(1, dt * k);
};

export function stepBugs(dt: number) {
  const away = world.raining || world.wet > 0.3 || light.night > 0.45 || settings.theme === 'winter';
  while (flies.length > settings.flies) flies.pop();
  while (flies.length < settings.flies) flies.push(makeFly(flies.length));
  while (butts.length > settings.butts) butts.pop();
  while (butts.length < settings.butts) butts.push(makeButterfly(butts.length));
  for (const o of flies) if (o.st !== 'sit') apart(flies, o, dt);
  for (const o of butts) if (!(o.rest > 0)) apart(butts, o, dt);
  for (const o of flies) {
    o.t -= dt;
    if (away) {
      o.st = 'fly';
      seek(o, [o.p[0] + 0.6, 3.6, o.p[2] - 0.2], 1.3, 2, dt);
      if (o.p[1] > 3.3) {
        o.p[1] = 3.3;
        o.v = [0, 0, 0];
      }
      o.t = rand(1, 5);
      turn(o, dt, 5);
      continue;
    }
    if (o.st === 'sit') {
      const q = o.at();
      o.p = q;
      o.v = [0, 0, 0];
      if (o.t < 0 || blocked(o.pid) || fish.some((f) => f.y > -0.05 && Math.hypot(f.x - q[0], f.z - q[2]) < 0.09)) {
        o.st = 'fly';
        choosePerch(o);
        o.t = rand(3, 8);
        o.hov = null;
      }
    } else if (o.t > 0) {
      o.ht -= dt;
      if (!o.hov || o.ht < 0) {
        o.hov = [rand(-1.9, 1.7), rand(0.22, 0.75), rand(-4.0, -2.3)];
        o.ht = rand(0.7, 1.9);
      }
      const l = seek(o, o.hov, 1.7, 5, dt);
      if (l < 0.3) o.p[1] += Math.sin(world.time * 6 + o.ph) * 0.0006;
      turn(o, dt, 9);
    } else {
      if (blocked(o.pid)) {
        choosePerch(o);
        o.t = rand(1, 3);
        continue;
      }
      const q = o.at(),
        l = seek(o, [q[0], q[1] + (Math.hypot(q[0] - o.p[0], q[2] - o.p[2]) > 0.12 ? 0.1 : 0), q[2]], 1.2, 5, dt);
      turn(o, dt, 7);
      if (l < 0.02) {
        o.st = 'sit';
        o.t = rand(6, 18);
        if (q[1] < 0.05) ripple(q[0], q[2], 0.02, 0.003);
      }
    }
  }
  for (const o of butts) {
    o.t -= dt;
    if (away) {
      seek(o, [o.p[0] - 0.5, 3.6, o.p[2] - 0.4], 0.9, 1.6, dt);
      if (o.p[1] > 3.3) {
        o.p[1] = 3.3;
        o.v = [0, 0, 0];
      }
      o.rest = 0;
      o.goal = null;
      o.ph += dt * 16;
      turn(o, dt, 4);
      continue;
    }
    if (o.rest > 0) {
      o.rest -= dt;
      o.ph += dt * 2.1;
      if (o.rest <= 0) o.goal = null;
      continue;
    }
    if (!o.goal || o.t < 0) {
      o.fl = Math.random() < 0.5 && flowers.length ? (Math.random() * flowers.length) | 0 : -1;
      if (
        o.fl >= 0 &&
        butts.some(
          (q) => q !== o && q.fl >= 0 && Math.hypot(...flowers[q.fl].map((v, i) => v - flowers[o.fl][i])) < 0.25,
        )
      )
        o.fl = -1;
      o.land = o.fl >= 0;
      o.goal = o.land ? flowers[o.fl] : [rand(-2.1, 2), rand(0.3, 1.0), rand(-4.9, -2.5)];
      o.t = rand(6, 12);
    }
    o.ph += dt * (15 + 4 * Math.sin(world.time * 1.3 + o.seed));
    const near = Math.hypot(...o.goal.map((v, i) => v - o.p[i]));
    const w = Math.min(1, near * 1.5) * 0.3;
    const l = seek(
      o,
      [
        o.goal[0] + Math.sin(world.time * 2.3 + o.ph * 0.05) * w,
        o.goal[1] + Math.sin(world.time * 3.7 + o.seed * 2) * w * 0.8 + Math.min(0.12, near * 0.3),
        o.goal[2] + Math.cos(world.time * 1.9) * w,
      ],
      0.55,
      2.6,
      dt,
    );
    o.p[1] += Math.max(0, Math.cos(o.ph)) * dt * 0.1 * Math.min(1, near * 3);
    turn(o, dt, 4);
    if (l < 0.045 && o.land) {
      o.rest = rand(4, 10);
      o.p = [o.goal[0], o.goal[1] + 0.012, o.goal[2]];
    } else if (l < 0.12 && !o.land) o.goal = null;
  }
}
