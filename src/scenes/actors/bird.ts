/** Kingfisher geometry. */
import { bird, birdOn } from '@/domain/animals/bird';
import { frameOf, offset } from '@/domain/animals/frame';
import { vert } from '@/engine/mesh';
import { blob, critters, surface } from '@/scenes/actors/sculpt';

export function buildBird() {
  if (!birdOn()) return;
  const b = bird,
    Z = 0.066,
    [F, U, S_] = frameOf(b.yaw, b.pit),
    p = b.p,
    sit = b.st === 'sit',
    hd = sit ? frameOf(b.yaw, 0.05) : [F, U, S_],
    hp = offset(p, F, U, S_, Z * (sit ? 0.72 : 0.85), Z * (sit ? 0.42 : 0.12), 0);
  blob(p, F, U, S_, Z * 1.05, Z * 0.56, Z * 0.54, 9, 0, 0, 10, 14);
  blob(hp, hd[0], hd[1], hd[2], Z * 0.5, Z * 0.44, Z * 0.42, 9, 0, 3, 9, 14);
  blob(
    offset(hp, hd[0], hd[1], hd[2], Z * 0.95, -Z * 0.05, 0),
    hd[0],
    hd[1],
    hd[2],
    Z * 0.68,
    Z * 0.085,
    Z * 0.075,
    9,
    0,
    4,
    8,
    8,
  );
  for (const d of [1, -1])
    blob(
      offset(hp, hd[0], hd[1], hd[2], Z * 0.22, Z * 0.1, d * Z * 0.36),
      hd[0],
      hd[1],
      hd[2],
      Z * 0.09,
      Z * 0.09,
      Z * 0.07,
      9,
      0,
      1,
      5,
      6,
    );
  blob(offset(p, F, U, S_, -Z * 1.15, Z * 0.04, 0), F, U, S_, Z * 0.42, Z * 0.08, Z * 0.22, 9, 0, 2, 6, 8);
  if (b.carry)
    blob(
      offset(hp, hd[0], hd[1], hd[2], Z * 1.35, -Z * 0.08, 0),
      hd[2],
      hd[1],
      hd[0],
      Z * 0.55,
      Z * 0.16,
      Z * 0.09,
      9,
      0,
      5,
      7,
      8,
    );
  const fl = sit ? -1.15 : Math.sin(b.ph) * 0.95 + 0.15;
  for (const d of [1, -1]) {
    const c = Math.cos(fl),
      s_ = Math.sin(fl),
      W = [0, 1, 2].map((i) => S_[i] * d * c + U[i] * s_),
      N = [0, 1, 2].map((i) => U[i] * c - S_[i] * d * s_),
      L = Z * (sit ? 1.05 : 2.3);
    surface(7, 4, (u: number, v: number) => {
      const ch = Z * (1.05 - 0.55 * u * u),
        bk = sit ? -u * Z * 0.9 : -u * u * Z * 0.55;
      vert(
        critters,
        ...[0, 1, 2].map(
          (i) => p[i] + U[i] * Z * 0.22 + S_[i] * d * Z * 0.3 + W[i] * L * u + F[i] * (Z * 0.35 - ch * v + bk),
        ),
        ...N,
        u,
        v,
        2,
        0,
        9,
        0,
      );
    });
  }
}
