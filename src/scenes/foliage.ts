/**
 * What hangs on the canopy in autumn and winter. Both come from one walk over the boughs, because they share the
 * random sequence: that keeps every maple leaf and pine needle exactly where it was designed to be.
 */
import { MAPLE_COLORS } from '@/domain/leaves';
import { onDeck, shoreDist } from '@/domain/pond';
import { ground, mound } from '@/domain/terrain';
import { type Geometry, type LeafData, STRIDE, vert } from '@/engine/mesh';
import { addLeaf, shuffleByTwig } from '@/scenes/builders';
import type { Canopy } from '@/scenes/canopy';
import type { Twigs } from '@/scenes/ground';
import { createRng } from '@/scenes/random';
import { TAU, linearRgb, mix3, normalize, scale3, valueNoise } from '@/shared/math';
import { onScreen } from '@/shared/projection';

export interface Foliage {
  maples: LeafData[];
  mapleLitter: LeafData[];
  pine: LeafData[];
  snow: { g: Geometry; idx: number[] };
}

/** One maple leaf made of up to seven lobes. */
const momiji = (l: LeafData[], o: number[], A: number[], N: number[], sz: number, c: number[], ao: number, n = 7) => {
  A = normalize(A);
  let B = [A[1] * N[2] - A[2] * N[1], A[2] * N[0] - A[0] * N[2], A[0] * N[1] - A[1] * N[0]];
  B = normalize(B);
  const M = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]].map((v) => -v),
    L = [
      [0, 1, 0.36],
      [0.6, 0.92, 0.34],
      [-0.6, 0.92, 0.34],
      [1.24, 0.7, 0.33],
      [-1.24, 0.7, 0.33],
      [2.0, 0.42, 0.34],
      [-2.0, 0.42, 0.34],
    ];
  for (let i = 0; i < n; i++) {
    const [a, q, w] = L[i],
      ca = Math.cos(a),
      sa = Math.sin(a);
    addLeaf(
      l,
      o,
      sz * q,
      A.map((v, j) => v * ca + B[j] * sa),
      w,
      M,
      ao,
      c,
      0.3,
    );
  }
};

export function buildFoliage(twigs: Twigs, canopy: Canopy): Foliage {
  const rk = createRng(canopy.rngState),
    { clusters } = twigs,
    { farBoughs } = canopy;
  const maples: LeafData[] = [],
    pine: LeafData[] = [],
    mapleLitter: LeafData[] = [];
  const snow = { g: { d: new Float32Array(26000 * STRIDE), n: 0 }, idx: [] as number[] };
  const needles = (l: LeafData[], o: number[], up: number[], sz: number, n: number, ao: number) => {
    for (let i = 0; i < n; i++) {
      const A = normalize([up[0] + rk(-0.9, 0.9), up[1] + rk(-0.25, 0.9), up[2] + rk(-0.9, 0.9)]);
      addLeaf(
        l,
        o,
        sz * rk(0.75, 1.1),
        A,
        0.05,
        [rk(-0.6, 0.6), 1, rk(0.1, 0.9)],
        ao,
        scale3(mix3(linearRgb(36, 78, 48), linearRgb(74, 116, 66), rk()), rk(0.8, 1.1)),
        2.7,
      );
    }
  };
  const mc = (p: number[]) => {
    const z = valueNoise(p[0] * 2.2 + 20, p[1] * 3 + p[2] * 2),
      q = z + rk(-0.22, 0.22);
    return scale3(
      q < 0.3
        ? MAPLE_COLORS[3]
        : q < 0.52
          ? MAPLE_COLORS[0]
          : q < 0.72
            ? MAPLE_COLORS[1]
            : q < 0.88
              ? MAPLE_COLORS[2]
              : MAPLE_COLORS[4],
      rk(0.85, 1.12),
    );
  };
  const puff = (c: number[], a: number, b: number, d: number) => {
    const s = snow.g.n,
      A = 5,
      B = 7;
    for (let i = 0; i <= A; i++)
      for (let k = 0; k <= B; k++) {
        const th = (i / A) * Math.PI * 0.62,
          ph = (k / B) * TAU,
          x = Math.sin(th) * Math.cos(ph),
          y = Math.cos(th),
          z = Math.sin(th) * Math.sin(ph),
          w = 1 + 0.22 * (valueNoise(x * 2 + c[0] * 30, z * 2 + c[2] * 30) - 0.5);
        vert(
          snow.g,
          c[0] + x * a * w,
          c[1] + (y - 0.35) * b * w,
          c[2] + z * d * w,
          (x / a) * b,
          y,
          (z / d) * b,
          0,
          0,
          2.9,
          0,
          0,
          0,
        );
      }
    for (let i = 0; i < A; i++)
      for (let k = 0; k < B; k++) {
        const o = s + i * (B + 1) + k,
          p = o + B + 1;
        snow.idx.push(o, p, o + 1, o + 1, p, p + 1);
      }
  };
  clusters.forEach(([q, p], i) => {
    const n = rk() < 0.55 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const o = [q[0] + rk(-0.05, 0.05), q[1] + rk(-0.05, 0.04), q[2] + rk(-0.05, 0.05)];
      momiji(
        maples,
        o,
        [rk(-0.8, 0.8), -rk(0.2, 1), rk(-0.4, 0.5)],
        normalize([rk(-0.7, 0.7), rk(-0.1, 0.9), rk(0.3, 1.1)]),
        rk(0.052, 0.078),
        mc(o),
        rk(0.75, 1),
        7,
      );
    }
    if (i % 5 < 4) {
      const u = [rk(-0.7, 0.7), rk(-0.1, 0.7), rk(-0.1, 0.8)],
        o = [p[0] + rk(-0.03, 0.03), p[1] + rk(-0.03, 0.03), p[2] + rk(-0.03, 0.03)];
      needles(pine, o, u, rk(0.085, 0.125), 24, rk(0.75, 1));
      if (i % 11 === 0)
        puff([o[0] + u[0] * 0.03, o[1] + 0.034, o[2] + u[2] * 0.03], rk(0.022, 0.036), rk(0.02, 0.03), rk(0.02, 0.032));
    }
  });
  farBoughs.forEach(([p, R_], i) => {
    for (let k = 0; k < 6; k++) {
      const o = [p[0] + rk(-1, 1) * R_ * 1.15, p[1] + rk(-0.95, 0.55) * R_, p[2] + rk(-1, 1) * R_ * 0.8];
      if (!onScreen(o, 40)) continue;
      momiji(
        maples,
        o,
        [rk(-0.8, 0.8), -rk(0.1, 1), rk(-0.4, 0.5)],
        normalize([rk(-0.7, 0.7), rk(0.1, 1), rk(0.3, 1.1)]),
        rk(0.062, 0.09),
        mc(o),
        rk(0.6, 1),
        5,
      );
    }
    for (let k = 0; k < 4; k++) {
      const o = [p[0] + rk(-1, 1) * R_, p[1] + rk(-0.6, 0.4) * R_, p[2] + rk(-1, 1) * R_ * 0.7];
      if (!onScreen(o, 40)) continue;
      needles(pine, o, [rk(-0.7, 0.7), rk(0.1, 0.7), rk(-0.3, 0.6)], rk(0.12, 0.17), 18, rk(0.7, 1));
      if (k < 1 && i % 2) puff([o[0], o[1] + 0.05, o[2]], rk(0.035, 0.06), rk(0.028, 0.04), rk(0.03, 0.05));
    }
  });
  const sf = (x: number, z: number) => ground(x, z) + mound(x, z);
  for (let i = 0, t = 0; i < 430 && t < 20000; t++) {
    const x = rk(-4.8, 4.8),
      z = rk(-7.2, -1.4),
      d = -shoreDist(x, z);
    if (d < 0.02 || mound(x, z) < 0.06 || onDeck(x, z) || valueNoise(x * 2 + 9, z * 2) + rk(-0.25, 0.25) < 0.45)
      continue;
    const y = sf(x, z) + rk(0.02, 0.05);
    if (!onScreen([x, y, z], 20)) continue;
    i++;
    const a = rk(0, TAU);
    momiji(
      mapleLitter,
      [x, y, z],
      [Math.cos(a), rk(-0.3, 0.3), Math.sin(a)],
      normalize([rk(-0.5, 0.5), 1, rk(-0.2, 0.6)]),
      rk(0.04, 0.058),
      mc([x, y, z]),
      1,
      5,
    );
  }

  const shuffledMaples = shuffleByTwig(maples, rk);
  return { maples: shuffledMaples, mapleLitter, pine: shuffleByTwig(pine, rk), snow };
}
