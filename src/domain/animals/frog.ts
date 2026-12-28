/** Frog: sits on a lily pad and jumps when it is touched or bored. */
import { found } from '@/domain/book';
import { fish } from '@/domain/fish';
import { PADS, onDeck, padAt, shoreDist } from '@/domain/pond';
import { lotusOn, settings } from '@/domain/settings';
import { ripple } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, mix, rand } from '@/shared/math';

type FrogState = 'sit' | 'air' | 'gone';

const FROG_PADS = [3, 1, 6, 8, 4];

export const frog = {
  st: 'sit' as FrogState,
  pad: 3,
  yaw: 2.5,
  t: rand(22, 45),
  p: [0, 0, 0],
  k: 0,
  pit: 0.25,
  from: [0, 0, 0],
  to: [0, 0, 0],
  land: 'sit' as FrogState,
  dur: 0.5,
  hop: 0.2,
};

export function frogJump(toPad = -1) {
  if (frog.st === 'air') return;
  let to: number[], from: number[];
  if (toPad >= 0) {
    const q = padAt(toPad);
    const a = rand(0, TAU),
      w = [q[0] + Math.cos(a) * 0.34, -0.03, q[2] + Math.sin(a) * 0.3];
    from = w;
    to = q;
    frog.pad = toPad;
    ripple(w[0], w[2], 0.05, 0.03);
    emit('plop', w[0], 0.06);
  } else {
    from = [...frog.p];
    let best: number[] | null = null;
    for (let k = 0; k < 60; k++) {
      const a = rand(0, TAU),
        d = rand(0.38, 0.62),
        x = from[0] + Math.cos(a) * d,
        z = from[2] + Math.sin(a) * d;
      if (
        shoreDist(x, z) > 0.16 &&
        !onDeck(x, z) &&
        PADS.every((_, i) => {
          const q = padAt(i);
          return Math.hypot(q[0] - x, q[2] - z) > q[3] + 0.05;
        })
      ) {
        best = [x, -0.02, z];
        break;
      }
    }
    if (!best) best = [from[0] - 0.4, -0.02, from[2]];
    to = best;
    ripple(from[0], from[2], 0.09, 0.02);
  }
  Object.assign(frog, {
    st: 'air',
    k: 0,
    from,
    to,
    land: toPad >= 0 ? 'sit' : 'gone',
    yaw: Math.atan2(to[2] - from[2], to[0] - from[0]),
    dur: toPad >= 0 ? 0.42 : 0.55,
    hop: toPad >= 0 ? 0.13 : 0.24,
  });
}

export function stepFrog(dt: number) {
  const f = frog;
  if (!settings.frog || !lotusOn()) {
    f.st = 'gone';
    f.t = 2;
    return;
  }
  f.t -= dt;
  if (f.st === 'sit') {
    const q = padAt(f.pad);
    f.p = [q[0] - 0.02, q[1], q[2] + 0.03];
    f.pit = 0.3;
    if (f.t < 0) frogJump();
  } else if (f.st === 'air') {
    f.k += dt / f.dur;
    const k = Math.min(1, f.k);
    f.p = [0, 1, 2].map((i) => mix(f.from[i], f.to[i], k));
    f.p[1] += Math.sin(k * Math.PI) * f.hop;
    f.pit = Math.cos(k * Math.PI) * 0.85;
    if (f.k >= 1) {
      f.st = f.land;
      if (f.st === 'gone') {
        found('frog');
        ripple(f.to[0], f.to[2], 0.075, -0.075);
        for (let i = 0; i < 9; i++) ripple(f.to[0] + rand(-0.14, 0.14), f.to[2] + rand(-0.14, 0.14), 0.02, -0.018);
        emit('plop', f.to[0], 0.3);
        f.t = rand(14, 32);
        for (const o of fish)
          if (Math.hypot(o.x - f.to[0], o.z - f.to[2]) < 0.8) {
            o.sp += 0.35;
            o.gt = 0;
          }
      } else {
        ripple(f.to[0], f.to[2], 0.1, -0.02);
        f.t = rand(25, 70);
        f.yaw = rand(1.2, 2.6);
      }
    }
  } else if (f.t < 0) frogJump(FROG_PADS[(Math.random() * FROG_PADS.length) | 0]);
}
