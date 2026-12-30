/** Rocks, stepping stones and the bamboo fence. */
import { type Geometry, STRIDE, staticMesh, vert } from '@/engine/mesh';
import { lathe, tube } from '@/scenes/builders';
import type { ItemModel, Models } from '@/scenes/items';
import { createRng } from '@/scenes/random';
import { TAU, clamp, mix, normalize, valueNoise } from '@/shared/math';

const ROCK = 2,
  /** The variety of rock on which little moss grows. With more, a stone looks like a bush or vanishes in the lawn. */
  LITTLE_MOSS = 0.5,
  BAMBOO = 3.1,
  /** Painted things, and the variety that is nearly black. */
  ROPE = [2.97, 6] as const;

const solidOnly = (vertices: number, build: (M: Geometry, I: number[]) => void): ItemModel => ({
  solid: staticMesh(vertices, build),
  leaves: null,
  petals: null,
});

/** A rounded boulder, `size` from the middle to each side and to the top. Its foot reaches the bed of a pond. */
function rock(seed: number, size: number[], rows: number, sides: number) {
  const [a, b, c] = size,
    BELOW = 2,
    MIDDLE = 0.03;
  const at = (i: number, k: number) => {
    // The upper half of a ball, then two rows straight down.
    const th = (Math.min(1, i / (rows - BELOW)) * Math.PI) / 2,
      down = clamp((i - rows + BELOW) / BELOW, 0, 1),
      ph = (k / sides) * TAU,
      dx = Math.sin(th) * Math.cos(ph),
      dy = Math.cos(th),
      dz = Math.sin(th) * Math.sin(ph),
      n = valueNoise(dx * 1.6 + seed, dy * 1.6 + dz * 1.3 + seed),
      wide = 0.72 + 0.5 * n + 0.09 * valueNoise(dx * 4 + seed, dz * 4 + dy * 3),
      w = wide * (1 - 0.22 * down);
    return [dx * a * w, mix(MIDDLE + dy * b * wide, -0.62, down), dz * c * w];
  };
  return solidOnly((rows + 1) * (sides + 1), (M, I) => {
    for (let i = 0; i <= rows; i++)
      for (let k = 0; k <= sides; k++) {
        const [p, q, r, s] = [at(i + 0.1, k), at(i - 0.1, k), at(i, k + 0.1), at(i, k - 0.1)],
          [u, v] = [p.map((x, j) => x - q[j]), r.map((x, j) => x - s[j])],
          N = i ? [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]] : [0, 1, 0];
        vert(M, ...at(i, k), ...normalize(N), i / rows, k / sides, ROCK, LITTLE_MOSS, 0, 0);
      }
    for (let i = 0; i < rows; i++)
      for (let k = 0; k < sides; k++) {
        const o = i * (sides + 1) + k,
          p = o + sides + 1;
        if (i) I.push(o, p, o + 1);
        I.push(o + 1, p, p + 1);
      }
  });
}

/** A straight bamboo cane with its open ends closed: the first, the last or both. */
function cane(M: Geometry, I: number[], from: number[], to: number[], r: number, joints: number, ends: number[]) {
  const SIDES = 8,
    start = M.n;
  tube(M, I, [from, to], r, r, BAMBOO, 1, SIDES, joints);
  for (const end of ends) {
    const c = [from, to][end],
      N = normalize([from, to][end].map((v, j) => v - [to, from][end][j])),
      o = M.n;
    // 2: the cut, which is darker.
    vert(M, ...c, ...N, 0.5, 2, BAMBOO, 1, 0, 0);
    for (let k = 0; k <= SIDES; k++) {
      const v = (start + end * (SIDES + 1) + k) * STRIDE;
      vert(M, M.d[v], M.d[v + 1], M.d[v + 2], ...N, 0.5, 1, BAMBOO, 1, 0, 0);
      if (k) I.push(o, o + k, o + k + 1);
    }
  }
}

function fence() {
  const rng = createRng(907),
    POLES = 9,
    RAIL = 0.014,
    POLE = 0.018;
  return solidOnly(2200, (M, I) => {
    const rails = [0.12, 0.33];
    for (const y of rails) cane(M, I, [-0.5, y, 0], [0.5, y, 0], RAIL, 4.4, [0, 1]);
    for (let i = 0; i < POLES; i++) {
      // Evenly also across the gap to the next fence, in front of the rails and behind them in turn.
      const x = (i - 4) / POLES,
        side = i % 2 ? -1 : 1,
        z = side * (RAIL + POLE);
      cane(M, I, [x, -0.1, z], [x + rng(-0.004, 0.004), rng(0.41, 0.445), z], POLE, rng(2.2, 3.4), [1]);
      for (const y of rails) {
        // Rope crosswise around pole and rail, over the pole on one side and over the rail on the other.
        const over = side * (RAIL + 2 * POLE + 0.002),
          back = -side * (RAIL + 0.002);
        for (const out of [over, back])
          for (const slope of [1, -1]) {
            const [ex, ey, w] = [POLE + 0.007, slope * (RAIL + 0.009), 0.0075],
              l = Math.hypot(ex, ey),
              across = [-ey / l, ex / l, 0],
              s = M.n;
            [-1, -0.6, 0.6, 1].forEach((t, k) => {
              const p = [x + t * ex, y + t * ey, k % 3 ? out : side * RAIL];
              for (const e of [-1, 1])
                vert(
                  M,
                  ...p.map((v, j) => v + across[j] * e * w),
                  ...normalize([across[0] * e, across[1] * e, Math.sign(out)]),
                  k / 3,
                  0,
                  ...ROPE,
                  0,
                  0,
                );
              if (k) I.push(s + k * 2 - 2, s + k * 2 - 1, s + k * 2, s + k * 2 - 1, s + k * 2, s + k * 2 + 1);
            });
          }
      }
    }
  });
}

export const stones: Models = {
  rockBig: () => rock(13.7, [0.35, 0.318, 0.29], 12, 22),
  rockSmall: () => rock(31.3, [0.19, 0.128, 0.15], 9, 16),
  steppingStone: () =>
    solidOnly(300, (M, I) =>
      lathe(
        M,
        I,
        [0, 0, 0],
        [
          [0.2, -0.09],
          [0.215, 0.012],
          [0.2, 0.034],
          [0, 0.04],
        ],
        15,
        ROCK,
        0,
        LITTLE_MOSS,
        0.45,
      ),
    ),
  fence,
};
