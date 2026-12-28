/** Frog geometry. */
import { frameOf, offset } from '@/domain/animals/frame';
import { frog } from '@/domain/animals/frog';
import { world } from '@/domain/world';
import { blob, limb } from '@/scenes/actors/sculpt';
import { mix } from '@/shared/math';

export function buildFrog() {
  const f = frog;
  if (f.st === 'gone') return;
  const Z = 0.052,
    [F, U, S] = frameOf(f.yaw, f.pit),
    air = f.st === 'air' ? Math.sin(Math.min(1, f.k) * Math.PI) : 0,
    br = 1 + 0.035 * Math.sin(world.time * 5.2) * (1 - air),
    p = offset(f.p, F, [0, 1, 0], S, 0, Z * 0.62, 0);
  blob(p, F, U, S, Z * 1.05, Z * 0.55 * br, Z * 0.72 * br, 4, 0, 0, 12, 16);
  blob(offset(p, F, U, S, Z * 0.72, Z * 0.1, 0), F, U, S, Z * 0.62, Z * 0.42, Z * 0.6, 4, 0, 0, 10, 14);
  for (const d of [1, -1]) {
    blob(
      offset(p, F, U, S, Z * 0.82, Z * 0.44, d * Z * 0.36),
      S.map((v) => v * d),
      F,
      U,
      Z * 0.17,
      Z * 0.19,
      Z * 0.18,
      4,
      0,
      1,
      8,
      14,
    );
    const sit = (a: number[], b: number[]) => a.map((v: number, i: number) => mix(v, b[i], air)),
      leg = (P: number[][], Q: number[][], rs_: number[]) =>
        limb(
          P.map((v, i: number) => {
            const q = sit(v, Q[i]);
            return offset(p, F, U, S, Z * q[0], Z * q[1], d * Z * q[2]);
          }),
          rs_.map((v: number) => v * Z),
        );
    leg(
      [
        [-0.5, -0.05, 0.38],
        [0.06, 0.06, 0.98],
        [-0.72, -0.34, 0.92],
        [-0.1, -0.46, 1.28],
      ],
      [
        [-0.6, 0, 0.32],
        [-1.3, -0.06, 0.62],
        [-2.0, -0.12, 0.36],
        [-2.65, -0.22, 0.52],
      ],
      [0.3, 0.23, 0.12, 0.1],
    );
    leg(
      [
        [0.42, -0.16, 0.46],
        [0.42, -0.2, 0.92],
        [0.78, -0.4, 0.92],
        [1.0, -0.47, 1.06],
      ],
      [
        [0.4, -0.2, 0.42],
        [0.12, -0.34, 0.7],
        [-0.2, -0.42, 0.62],
        [-0.45, -0.46, 0.62],
      ],
      [0.19, 0.13, 0.09, 0.08],
    );
  }
}
