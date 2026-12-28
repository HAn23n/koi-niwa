/**
 * The far right corner, in every season: a small tree with a branch for the kingfisher pair, and bushes over what
 * was bare gravel. It has its own random numbers, so adding to it moves nothing else in the garden.
 */
import { PAIR_PERCH } from '@/domain/pond';
import { ground } from '@/domain/terrain';
import { type LeafBatch, type LeafData, type Mesh, leafBatch, staticMesh } from '@/engine/mesh';
import { addLeaf, tube } from '@/scenes/builders';
import { createRng } from '@/scenes/random';
import { TAU, linearRgb, mix3, scale3 } from '@/shared/math';
import { toWorld } from '@/shared/projection';

export interface Corner {
  wood: Mesh;
  leaves: LeafBatch;
}

let built: Corner | null = null;
export const corner = () => (built ??= { wood: buildWood(), leaves: buildLeaves() });

/** From the middle of the perch branch up to its bark. */
const PERCH_RADIUS = 0.022;

const buildWood = () =>
  staticMesh(1500, (M, I) => {
    const [x, y, z] = PAIR_PERCH;
    tube(
      M,
      I,
      [
        [2.95, -0.05, -4.2],
        [2.88, 0.45, -4.15],
        [2.78, 0.9, -4.2],
        [2.85, 1.2, -4.25],
      ],
      0.1,
      0.05,
      1,
      5,
      9,
    );
    tube(
      M,
      I,
      [
        [2.86, 0.55, -4.15],
        [x + 0.3, y - 0.01, z - 0.08],
        [x, y - PERCH_RADIUS, z],
        [x - 0.34, y + 0.01, z + 0.02],
      ],
      0.04,
      0.014,
      1,
      5,
      7,
    );
  });

function buildLeaves() {
  const rs = createRng(9137),
    leaves: LeafData[] = [],
    dark = linearRgb(52, 94, 56),
    pale = linearRgb(132, 150, 62);
  /** A round bush, or a tree crown when it is held up high. */
  const clump = (cx: number, cy: number, cz: number, r: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = rs(0, TAU),
        up = rs(0, 1),
        out = Math.sqrt(1 - up * up) * rs(0.6, 1),
        q = rs(0, TAU);
      addLeaf(
        leaves,
        [cx + Math.cos(a) * out * r, cy + up * r * 0.7, cz + Math.sin(a) * out * r],
        rs(0.04, 0.07),
        [Math.cos(q), rs(-0.6, 0.2), Math.sin(q)],
        rs(0.5, 0.7),
        [Math.cos(a) * out + rs(-0.4, 0.4), 1, Math.sin(a) * out + rs(-0.4, 0.4)],
        0.35 + 0.65 * up,
        scale3(mix3(dark, pale, rs()), rs(0.75, 1.2)),
        0,
      );
    }
  };
  clump(2.86, 1.12, -4.25, 0.42, 700);
  clump(2.5, 1.2, -4.45, 0.3, 350);
  for (const [px, py, r] of [
    [1680, 120, 0.45],
    [1840, 90, 0.55],
    [2000, 130, 0.55],
    [1760, 215, 0.4],
    [1915, 225, 0.5],
    [2035, 290, 0.4],
    [1650, 180, 0.4],
    [1975, 40, 0.5],
    [1725, 150, 0.36],
  ]) {
    const [x, z] = toWorld(px, py);
    clump(x, ground(x, z), z, r, 520);
  }
  return leafBatch(4, 2, leaves.length, leaves);
}
