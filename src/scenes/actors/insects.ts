/** Dragonfly and butterfly geometry. */
import { frameOf, offset } from '@/domain/animals/frame';
import { butts, flies } from '@/domain/animals/insects';
import { world } from '@/domain/world';
import { vert } from '@/engine/mesh';
import { buildBird } from '@/scenes/actors/bird';
import { blob, critters, pen, surface } from '@/scenes/actors/sculpt';
import { clamp, mix } from '@/shared/math';

export function buildBugs() {
  const seen = (o: { p: number[] }) => o.p[1] < 3.1;
  for (const o of flies)
    if (seen(o)) {
      const [F, U, S] = frameOf(o.yaw, o.st === 'sit' ? 0.12 : clamp(-o.v[1] * 0.2 - 0.05, -0.3, 0.3)),
        p = offset(o.p, F, U, S, 0, 0.012, 0);
      blob(offset(p, F, U, S, 0.012, 0, 0), F, U, S, 0.017, 0.01, 0.0088, 6, 0, 1, 6, 8);
      blob(offset(p, F, U, S, 0.032, 0.001, 0), F, U, S, 0.0075, 0.0075, 0.0105, 6, 0, 1, 6, 8);
      blob(offset(p, F, U, S, -0.038, 0.001, 0), F, U, S, 0.042, 0.0046, 0.0046, 6, 0, 0, 10, 7);
    }
  for (const o of butts)
    if (seen(o)) {
      const [F, U, S] = frameOf(o.yaw, 0.2);
      blob(offset(o.p, F, U, S, 0, 0.004, 0), F, U, S, 0.02, 0.0034, 0.0034, 6, 1, 0, 6, 6);
    }
  for (const o of butts)
    if (seen(o)) {
      const [F, U, S] = frameOf(o.yaw, 0.2),
        fl = o.rest > 0 ? 0.95 + 0.42 * Math.sin(o.ph) : 0.3 + 1.0 * Math.sin(o.ph);
      for (const d of [1, -1]) {
        const c = Math.cos(fl),
          s = Math.sin(fl),
          W = [0, 1, 2].map((i) => S[i] * d * c + U[i] * s),
          N = [0, 1, 2].map((i) => U[i] * c - S[i] * d * s);
        surface(5, 16, (u: number, v: number) => {
          const a = mix(1.22, -1.25, v),
            rr =
              0.054 *
              (v < 0.52 ? 0.8 + 0.36 * Math.sin((0.52 - v) * 3.6 + 0.25) : 0.66 + 0.24 * Math.sin((v - 0.52) * 6.2)) *
              (1 - 0.16 * Math.exp(-(((v - 0.52) / 0.05) ** 2))) *
              u;
          vert(
            critters,
            ...[0, 1, 2].map((i) => o.p[i] + U[i] * 0.005 + F[i] * Math.sin(a) * rr + W[i] * Math.cos(a) * rr),
            ...N,
            u,
            v,
            0,
            0,
            5,
            o.seed,
          );
        });
      }
    }
  buildBird();
  if (pen.need) pen.solid = pen.idx.length;
  for (const o of flies)
    if (seen(o)) {
      const [F, U, S] = frameOf(o.yaw, o.st === 'sit' ? 0.12 : -0.05),
        sit = o.st === 'sit',
        p = offset(o.p, F, U, S, 0.012, 0.021, 0);
      for (const d of [1, -1])
        for (const h of [0, 1]) {
          const fl = sit ? -0.1 : Math.sin(world.time * 61 + h * 2.2 + o.ph) * 0.5 + 0.12,
            c = Math.cos(fl),
            s = Math.sin(fl),
            W = [0, 1, 2].map((i) => S[i] * d * c + U[i] * s),
            sw = h ? -0.22 : 0.2;
          surface(8, 3, (u: number, v: number) => {
            const L = 0.072 * u,
              w = 0.0205 * (h ? 1.25 : 1) * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) ** 0.6 * (v - 0.35);
            vert(
              critters,
              ...[0, 1, 2].map((i) => p[i] + F[i] * (L * sw - w - h * 0.01) + W[i] * L),
              ...U,
              u,
              v,
              sit ? 1 : 0.62,
              0,
              7,
              0,
            );
          });
        }
    }
}
