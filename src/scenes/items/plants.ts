/** Bushes: a dark core in the shape of the plant, covered with leaves that lie on it like shingles. */
import { type LeafData, leafBatch, staticMesh } from '@/engine/mesh';
import { addLeaf, lathe, shuffleByTwig } from '@/scenes/builders';
import type { Models } from '@/scenes/items';
import { type Rng, createRng } from '@/scenes/random';
import { TAU, linearRgb, mix, mix3, normalize, scale3, valueNoise } from '@/shared/math';

/** Material and variety of the core: what is seen between the leaves. */
const DARK_FOLIAGE = [2.97, 10] as const;
/** The core goes this deep, so a bush on the slope of a bank does not float. */
const ROOT = -0.1;

const DEEP = linearRgb(46, 86, 44),
  FRESH = linearRgb(88, 132, 56),
  YOUNG = linearRgb(142, 164, 70);

/** How uneven the outline is. */
const LUMPS = 0.75;
/** What `lathe` does to the radius with this much jitter around the origin. The leaves must follow the core. */
const lump = (a: number, y: number) => 1 + LUMPS * (valueNoise(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + y * 9 + 5) - 0.5);

/** Share of the full width at a height between the foot (0) and the top (1): steep sides, a round top. */
const dome = (t: number) => Math.sqrt(1 - Math.max(0, t) ** 2.1);

/** A round bush: `r` and `h` are the size of the core, which the leaves cover by a few centimetres. */
function roundBush(rng: Rng, r: number, h: number, count: number) {
  const profile = [ROOT, 0.3 * h, 0.6 * h, 0.82 * h, 0.95 * h, h].map((y) => [r * dome(y / h), y]),
    leaves: LeafData[] = [];
  for (let i = 0; i < count; i++) {
    // Evenly over the surface: every leaf a golden angle on from the last, and a little higher.
    const t = mix(-0.05, 1, (i + rng()) / count),
      a = i * 2.39996 + rng(-0.25, 0.25),
      y = t * h,
      out = r * dome(t) * lump(a, y) + rng(0, 0.01),
      N = normalize([Math.cos(a) * dome(t), 1.1 * Math.max(0, t) + 0.12, Math.sin(a) * dome(t)]),
      // Down the side, turned to the left or right by up to a third of a circle, and lifted off the core.
      down = [Math.cos(a) * N[1], -Math.hypot(N[0], N[2]), Math.sin(a) * N[1]],
      side = [-Math.sin(a), 0, Math.cos(a)],
      q = rng(-0.3, 0.3) * TAU,
      // One in five stands off, which breaks the outline, but not at the foot, where it would lie on the ground alone.
      lift = 0.1 + (rng() < 0.2 && t > 0.45 ? rng(0.4, 0.8) : rng(0, 0.35)),
      A = normalize(down.map((v, j) => v * Math.cos(q) + side[j] * Math.sin(q) + N[j] * lift)),
      size = rng(0.058, 0.086),
      // Leaves hang from above their place, so they meet over the top as well.
      foot = [Math.cos(a) * out, y, Math.sin(a) * out].map((v, j) => v - A[j] * size * 0.4);
    addLeaf(
      leaves,
      foot,
      size,
      A,
      rng(0.58, 0.75),
      N.map((v) => v + rng(-0.4, 0.4)),
      mix(0.45, 1, Math.max(0, t) ** 0.7) * rng(0.8, 1),
      scale3(mix3(mix3(DEEP, FRESH, rng()), YOUNG, rng() < 0.35 * t ? rng(0.3, 0.9) : 0), rng(0.8, 1.2)),
      0,
    );
  }
  return {
    solid: staticMesh(400, (M, I) => lathe(M, I, [0, 0, 0], profile, 11, DARK_FOLIAGE[0], 0, DARK_FOLIAGE[1], LUMPS)),
    // Whatever share of the leaves is drawn, the first ones are spread over the whole bush.
    leaves: leafBatch(3, 1, leaves.length, shuffleByTwig(leaves, rng)),
    petals: null,
  };
}

export const plants: Models = {
  bush: () => roundBush(createRng(311), 0.225, 0.312, 281),
};
