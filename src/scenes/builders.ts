/** Building blocks for static geometry. */
import { type Geometry, type LeafData, vert } from '@/engine/mesh';
import type { Rng } from '@/scenes/random';
import { TAU, valueNoise } from '@/shared/math';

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
