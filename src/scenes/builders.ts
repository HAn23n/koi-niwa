/** Building blocks for static geometry. */
import { type Geometry, type LeafData, vert } from '@/engine/mesh';
import type { Rng } from '@/scenes/random';
import { TAU, clamp, mix, normalize, valueNoise } from '@/shared/math';

/** Adds one leaf: where, how big, which way it points, how wide, its normal, shade, colour and kind. */
export const addLeaf = (
  l: LeafData[],
  p: number[],
  sz: number,
  A: number[],
  w: number,
  N: number[],
  ao: number,
  c: number[],
  k: number,
) => l.push([...p, sz, ...A, w, ...N, ao, ...c, k]);

/** Spins a profile of [radius, height] points around a vertical axis. */
export function lathe(
  M: Geometry,
  I: number[],
  c: number[],
  prof: number[][],
  n: number,
  mat: number,
  yaw: number,
  fl = 0,
  jit = 0,
) {
  for (let k = 0; k < n; k++) {
    const a0 = yaw + (k / n) * TAU,
      a1 = yaw + ((k + 1) / n) * TAU,
      am = (a0 + a1) / 2,
      s = M.n;
    for (let i = 0; i < prof.length; i++) {
      const [q, y] = prof[i],
        pr = prof[Math.max(0, i - 1)],
        nx = prof[Math.min(prof.length - 1, i + 1)],
        dy = nx[1] - pr[1],
        dr = nx[0] - pr[0],
        l = Math.hypot(dy, dr) || 1;
      for (const a of [a0, a1]) {
        const na = n > 8 ? a : am,
          w = 1 + (jit ? jit * (valueNoise(Math.cos(a) * 2 + c[0] * 9 + 5, Math.sin(a) * 2 + y * 9 + 5) - 0.5) : 0);
        vert(
          M,
          c[0] + Math.cos(a) * q * w,
          c[1] + y,
          c[2] + Math.sin(a) * q * w,
          (Math.cos(na) * dy) / l,
          -dr / l,
          (Math.sin(na) * dy) / l,
          i / (prof.length - 1),
          (a === a0 ? k : k + 1) / n,
          mat,
          fl,
          0,
          0,
        );
      }
    }
    for (let i = 0; i < prof.length - 1; i++) {
      const o = s + i * 2;
      I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    }
  }
}

/** Groups leaves that share a twig, so a season can be thinned out without leaving half a flower behind. */
export function shuffleByTwig(leaves: LeafData[], rng: Rng) {
  const groups: LeafData[][] = [];
  let group: LeafData[] = [];
  for (const leaf of leaves) {
    if (group.length && (leaf[0] !== group[0][0] || leaf[1] !== group[0][1])) {
      groups.push(group);
      group = [];
    }
    group.push(leaf);
  }
  if (group.length) groups.push(group);
  for (let i = groups.length - 1; i > 0; i--) {
    const j = rng(0, i + 1) | 0;
    [groups[i], groups[j]] = [groups[j], groups[i]];
  }
  return groups.flat();
}

/** A tapering branch along a curve through `P`. Answers the curve. */
export const tube = (
  M: Geometry,
  I: number[],
  P: number[][],
  r0: number,
  r1: number,
  mat: number,
  seg = 5,
  sd = 9,
  fl = 0,
) => {
  const n = P.length - 1,
    s = M.n,
    A = n * seg,
    at = (t: number) => {
      const q = clamp(t, 0, 0.9999) * n,
        i = q | 0,
        f = q - i,
        g = (k: number) => P[clamp(k, 0, n)];
      return [0, 1, 2].map((j) => {
        const a = g(i - 1)[j],
          b = g(i)[j],
          c = g(i + 1)[j],
          d = g(i + 2)[j];
        return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
      });
    };
  for (let i = 0; i <= A; i++) {
    const t = i / A,
      p = at(t),
      a = at(Math.max(0, t - 0.01)),
      b = at(Math.min(1, t + 0.01)),
      D = normalize(b.map((v, j) => v - a[j])),
      X = normalize(Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [-D[2], 0, D[0]]),
      Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]],
      rr = mix(r0, r1, t);
    for (let k = 0; k <= sd; k++) {
      const q = (k / sd) * TAU,
        N = X.map((v, j) => v * Math.cos(q) + Y[j] * Math.sin(q)),
        R_ = rr * (1 + (r0 > 0.04 ? 0.16 * Math.sin(q * 3 + t * 7) + 0.1 * Math.sin(q * 5 - t * 13) : 0));
      vert(M, ...p.map((v, j) => v + N[j] * R_), ...N, t, k / sd, mat, fl, 0, 0);
    }
  }
  for (let i = 0; i < A; i++)
    for (let k = 0; k < sd; k++) {
      const o = s + i * (sd + 1) + k,
        p = o + sd + 1;
      I.push(o, p, o + 1, o + 1, p, p + 1);
    }
  return at;
};
