/** Turns the drifting leaves into leaf instances. */
import { type Leaf, MAX_LEAVES, MAX_PETALS, drift } from '@/domain/leaves';
import { world } from '@/domain/world';
import { fillLeaves, leafBatch } from '@/engine/mesh';
import { normalize } from '@/shared/math';

export const petalFallBatch = leafBatch(3, 2, MAX_PETALS);

export const fallingBatch = leafBatch(12, 8, MAX_LEAVES);

export function buildLeaves() {
  fillLeaves(fallingBatch, drift.leaves.filter((l) => !l.pet).map(leafInst));
  fillLeaves(
    petalFallBatch,
    drift.leaves.filter((l) => l.pet).flatMap((l) => (l.mp ? mapInst(l) : [leafInst(l)])),
  );
}

const MAPLE_LOBES = [
  [0, 1],
  [0.6, 0.92],
  [-0.6, 0.92],
  [1.26, 0.68],
  [-1.26, 0.68],
];

function mapInst(l: Leaf) {
  const a = leafInst(l),
    A = [a[4], a[5], a[6]],
    N = normalize([a[8], a[9], a[10]]),
    B = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]],
    sz = a[3],
    o = [l.x - A[0] * sz * 0.3, a[1], l.z - A[2] * sz * 0.3];
  return MAPLE_LOBES.map(([q, k]) => {
    const c = Math.cos(q),
      s_ = Math.sin(q);
    return [...o, sz * k, A[0] * c + B[0] * s_, A[1] * c + B[1] * s_, A[2] * c + B[2] * s_, 0.36, ...N, 1, ...l.c, 0.3];
  });
}

function leafInst(l: Leaf) {
  {
    const k = 1 - l.flat,
      s = Math.sin(l.ph),
      ti = s * 0.75 * k,
      ca = Math.cos(l.yaw),
      sa = Math.sin(l.yaw),
      ro = l.tum ? l.roll : Math.cos(l.ph * 0.7) * 0.5,
      cr = Math.cos(ro * k),
      sr = Math.sin(ro * k);
    const A = [ca, ti, sa],
      up = [-ti * ca, 1, -ti * sa],
      B = [-sa, 0, ca],
      N = up.map(
        (u, i) => u * cr + B[i] * sr + (l.st === 1 && i !== 1 ? 0.03 * Math.sin(world.time * 1.6 + l.ph + i) : 0),
      ),
      sz = l.sz * Math.min(1, l.life / 2.5),
      bob = l.st === 1 ? 0.003 * Math.sin(world.time * 1.7 + l.ph) + 0.004 : 0;
    return [
      l.x - ca * sz * 0.5,
      l.y + bob + (l.st ? sz * 0.03 : 0),
      l.z - sa * sz * 0.5,
      sz,
      ...A,
      l.w,
      ...N,
      1,
      ...l.c,
      l.pet ? 2 : 4,
    ];
  }
}
