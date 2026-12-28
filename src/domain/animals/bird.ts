/** Kingfisher: drops in every few minutes, perches, dives for a fish and leaves. */
import { found } from '@/domain/book';
import { fish } from '@/domain/fish';
import { SHISHI, deckPoint, randomSpot } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { wishes } from '@/domain/wishes';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { bezier, clamp, mix, rand, wrapAngle } from '@/shared/math';

type BirdState = 'off' | 'in' | 'sit' | 'dive' | 'under' | 'away';

export const bird = {
  st: 'off' as BirdState,
  t: rand(50, 100),
  p: [0, 9, 0],
  v: [1, 0, 0],
  yaw: 0,
  pit: 0,
  k: 0,
  carry: false,
  ph: 0,
  force: false,
  look: undefined as number | undefined,
  a: [0, 0, 0],
  b: [0, 0, 0],
  c: [0, 0, 0],
  d: 1,
};

const birdPerch = () =>
  settings.shishi
    ? [SHISHI[0] - 0.3, 0.585, SHISHI[1] - 0.045]
    : ((q) => [q[0], q[1] + 0.045, q[2]])(deckPoint(0.03, 0.5));

export function birdCall() {
  if (bird.st === 'off') {
    bird.t = 0.05;
    bird.force = true;
  }
}

export function stepBird(dt: number) {
  const b = bird;
  if (!settings.bird) {
    b.st = 'off';
    b.t = rand(60, 120);
    return;
  }
  b.ph += dt * (b.st === 'sit' ? 0 : 52);
  const o = [...b.p];
  if (b.st === 'off') {
    b.t -= dt;
    if (b.t < 0) {
      if ((world.raining || world.wet > 0.3 || light.night > 0.4) && !b.force) b.t = 30;
      else {
        b.force = false;
        Object.assign(b, {
          st: 'in',
          k: 0,
          a: [2.5, 1.75, -5.4],
          c: [1.2, 0.75, -4.3],
          b: birdPerch(),
          d: 1.5,
          carry: false,
        });
        b.p = [...b.a];
        emit('chirp', 1.2);
      }
    }
    return;
  }
  if (b.st === 'sit') {
    b.t -= dt;
    b.p = birdPerch();
    b.pit = 0.55 + 0.05 * Math.sin(world.time * 3);
    b.yaw += wrapAngle((b.look ?? 1.4) - b.yaw) * dt * 5;
    if (Math.random() < dt * 0.7) b.look = 1.5 + rand(-0.9, 0.9);
    if (b.t < 0) {
      let w = [-0.2, -3.2];
      for (let i = 0; i < 60; i++) {
        const q = randomSpot(),
          l = Math.hypot(q[0] - b.p[0], q[1] - b.p[2]);
        if (l > 0.5 && l < 1.5 && wishes.every((v) => Math.hypot(v.x - q[0], v.z - q[1]) > 0.3)) {
          w = q;
          break;
        }
      }
      const a = [...b.p];
      Object.assign(b, {
        st: 'dive',
        k: 0,
        a,
        b: [w[0], -0.03, w[1]],
        c: [mix(a[0], w[0], 0.45), a[1] + 0.28, mix(a[2], w[1], 0.45)],
        d: 0.62,
      });
      emit('chirp', b.p[0]);
    }
    return;
  }
  b.k += dt / b.d;
  const k = Math.min(1, b.k);
  if (b.st === 'under') {
    if (k >= 1) {
      const a = [b.b[0], 0, b.b[2]];
      b.carry = Math.random() < 0.8;
      Object.assign(b, { st: 'away', k: 0, a, c: [a[0] - 0.3, 0.75, a[2] - 0.1], b: [-2.9, 1.7, -5.0], d: 1.7 });
      ripple(a[0], a[2], 0.06, 0.03);
      emit('plop', a[0], 0.14);
    }
    return;
  }
  b.p = bezier(b.a, b.c, b.b, b.st === 'in' ? 1 - (1 - k) ** 1.8 : b.st === 'dive' ? k ** 1.35 : k ** 1.25);
  const v = b.p.map((q, i) => q - o[i]),
    l = Math.hypot(...v);
  if (l > 1e-5) {
    b.yaw = Math.atan2(v[2], v[0]);
    b.pit = Math.asin(clamp(v[1] / l, -1, 1));
  }
  if (k >= 1) {
    if (b.st === 'in') {
      b.st = 'sit';
      b.t = rand(4, 8);
    } else if (b.st === 'dive') {
      b.st = 'under';
      b.k = 0;
      b.d = 0.5;
      b.p = [b.p[0], 9, b.p[2]];
      const x = b.b[0],
        z = b.b[2];
      ripple(x, z, 0.08, -0.085);
      for (let i = 0; i < 12; i++) ripple(x + rand(-0.16, 0.16), z + rand(-0.16, 0.16), 0.02, -0.02);
      emit('plop', x, 0.32);
      found('bird');
      for (const f of fish)
        if (Math.hypot(f.x - x, f.z - z) < 0.9) {
          f.sp += 0.4;
          f.gt = 0;
        }
    } else {
      b.st = 'off';
      b.t = rand(190, 380);
    }
  }
}

export const birdOn = () => bird.st !== 'off' && bird.st !== 'under';
