/** Bushes: a dark core in the shape of the plant, covered with leaves that lie on it like shingles. */
import { type Geometry, type LeafData, leafBatch, staticMesh, vert } from '@/engine/mesh';
import { addLeaf, lathe, shuffleByTwig } from '@/scenes/builders';
import type { ItemModel, Models } from '@/scenes/items';
import { type Rng, createRng } from '@/scenes/random';
import { TAU, type Vec, type Vec3, clamp, linearRgb, mix, mix3, normalize, scale3, valueNoise } from '@/shared/math';

/** Material and variety of the core: what is seen between the leaves. */
const DARK_FOLIAGE = [2.97, 10] as const;
/** The core goes this deep, so a bush on the slope of a bank does not float. */
const ROOT = -0.1;
/** Kinds of leaves in the shader. A reed is a blade of grass that bends less. */
const LEAF = 0,
  PETAL = 2,
  REED = 2.6,
  /** As in the classic garden, but not all white in winter. */
  FERN = 2.7,
  GRASS = 3;

const HEART = linearRgb(236, 196, 72);

/** What covers a bush. */
interface Foliage {
  /** From the dark leaves to the light ones, and the young ones towards the top. */
  colours: [deep: Vec3, fresh: Vec3, young: Vec3];
  size: [min: number, max: number];
  width: [min: number, max: number];
  /** Share of the leaves that stand off, which breaks the outline. */
  stray: number;
}
const SHRUB: Foliage = {
  colours: [linearRgb(46, 86, 44), linearRgb(88, 132, 56), linearRgb(142, 164, 70)],
  size: [0.058, 0.086],
  width: [0.58, 0.75],
  stray: 0.2,
};

/** One leaf of a bush at `P` on its surface, which faces `N` there. `t` is the height, from the foot (0) to the top. */
function shingle(leaves: LeafData[], rng: Rng, P: Vec, N: Vec, t: number, { colours, size, width, stray }: Foliage) {
  const [deep, fresh, young] = colours,
    level = Math.hypot(N[0], N[2]),
    ca = N[0] / level,
    sa = N[2] / level,
    // Down the side, turned to the left or right by up to a third of a circle, and lifted off the core.
    down = [ca * N[1], -level, sa * N[1]],
    side = [-sa, 0, ca],
    q = rng(-0.3, 0.3) * TAU,
    // None stands off at the foot, where it would lie on the ground alone.
    lift = 0.1 + (rng() < stray && t > 0.45 ? rng(0.4, 0.8) : rng(0, 0.35)),
    A = normalize(down.map((v, j) => v * Math.cos(q) + side[j] * Math.sin(q) + N[j] * lift)),
    long = rng(...size);
  addLeaf(
    leaves,
    // Leaves hang from above their place, so they meet over the top as well.
    P.map((v, j) => v - A[j] * long * 0.4),
    long,
    A,
    rng(...width),
    N.map((v) => v + rng(-0.4, 0.4)),
    mix(0.45, 1, Math.max(0, t) ** 0.7) * rng(0.8, 1),
    scale3(mix3(mix3(deep, fresh, rng()), young, rng() < 0.35 * t ? rng(0.3, 0.9) : 0), rng(0.8, 1.2)),
    LEAF,
  );
}

/** How uneven the outline is. */
const LUMPS = 0.4;
/** What `lathe` does to the radius with this much jitter, `x` from the origin. The leaves must follow the core. */
const lump = (x: number, a: number, y: number) =>
  1 + LUMPS * (valueNoise(Math.cos(a) * 2 + x * 9 + 5, Math.sin(a) * 2 + y * 9 + 5) - 0.5);

/** Share of the full width at a height between the foot (0) and the top (1): steep sides, a round top. */
const dome = (t: number) => Math.sqrt(1 - Math.max(0, t) ** 2.1);

/** Around the core, and its rings from the root up: shares of the height. */
const SIDES = 11,
  rings = (h: number) => [ROOT / h, 0.3, 0.6, 0.82, 0.95, 1];
/** How far out the core of a dome is. The leaves must lie on its flat faces, not on the curve through its corners. */
function coreRadius([x, , r, h]: Dome, a: number, t: number) {
  const at = rings(h),
    j = at.findIndex((q) => q >= t),
    [low, high] = [at[j - 1], at[j]],
    step = TAU / SIDES,
    a0 = Math.floor(a / step) * step,
    corner = (b: number) => {
      const [p, q] = [low, high].map((ring) => r * dome(ring) * lump(x, b, ring * h));
      return mix(p, q, (t - low) / (high - low));
    },
    [p, q] = [corner(a0), corner(a0 + step)];
  return (p * q * Math.sin(step)) / (p * Math.sin(a - a0) + q * Math.sin(a0 + step - a));
}

type Dome = [x: number, z: number, r: number, h: number, count: number];

/** Round bushes grown into each other: the size of each core, which the leaves cover by a few centimetres. */
function roundBush(rng: Rng, domes: Dome[], foliage: Foliage, leafSegments = 3): ItemModel {
  const leaves: LeafData[] = [];
  for (const one of domes) {
    const [x, z, , h, count] = one;
    for (let i = 0; i < count; i++) {
      // Evenly over the surface: every leaf a golden angle on from the last, and a little higher.
      const t = mix(-0.05, 1, (i + rng()) / count),
        a = i * 2.39996 + rng(-0.25, 0.25),
        y = t * h,
        out = coreRadius(one, a, t) + rng(0, 0.01),
        P = [x + Math.cos(a) * out, y, z + Math.sin(a) * out],
        N = normalize([Math.cos(a) * dome(t), 1.1 * Math.max(0, t) + 0.12, Math.sin(a) * dome(t)]),
        hidden = domes.some((other) => {
          const [dx, dz] = [P[0] - other[0], P[2] - other[1]];
          return (
            other !== one &&
            y < other[3] &&
            Math.hypot(dx, dz) < coreRadius(other, Math.atan2(dz, dx), y / other[3]) * 0.94
          );
        });
      if (!hidden) shingle(leaves, rng, P, N, t, foliage);
    }
  }
  return {
    solid: staticMesh(400 * domes.length, (M, I) => {
      for (const [x, z, r, h] of domes) {
        const profile = rings(h).map((t) => [r * dome(t), t * h]);
        lathe(M, I, [x, 0, z], profile, SIDES, DARK_FOLIAGE[0], 0, DARK_FOLIAGE[1], LUMPS);
      }
    }),
    // Whatever share of the leaves is drawn, the first ones are spread over the whole bush.
    leaves: leafBatch(leafSegments, 1, leaves.length, shuffleByTwig(leaves, rng)),
    petals: null,
  };
}

/** Points spread evenly in a square: the next one always falls where there is most room. */
const spread = (i: number) => [(i * 0.7549 + 0.31) % 1, (i * 0.5698 + 0.57) % 1];

/** Five petals around a yellow heart, facing `N`. */
function flower(petals: LeafData[], rng: Rng, P: Vec, N: Vec, size: number, colour: Vec) {
  const X = normalize([N[1], -N[0], 0]),
    Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]],
    turn = rng(0, TAU),
    around = (a: number, lift: number) =>
      normalize(X.map((v, j) => v * Math.cos(a) + Y[j] * Math.sin(a) + N[j] * lift));
  for (let k = 0; k < 5; k++)
    addLeaf(
      petals,
      [...P],
      size,
      around(turn + (k * TAU) / 5, 0.3),
      0.95,
      [...N],
      1,
      scale3(colour, rng(0.88, 1.08)),
      PETAL,
    );
  const across = around(turn, 0);
  addLeaf(
    petals,
    P.map((v, j) => v + N[j] * 0.01 - across[j] * 0.011),
    0.022,
    across,
    1,
    [...N],
    1,
    HEART,
    0.3,
  );
}

/** A clipped hedge. Its ends are flat and full, so that hedges in a row become one. */
function hedge(): ItemModel {
  const rng = createRng(733),
    END = 0.5,
    WIDE = 0.2,
    TALL = 0.415,
    ROUND = 0.09,
    COUNT = 540,
    leaves: LeafData[] = [],
    foliage: Foliage = {
      colours: [linearRgb(40, 78, 38), linearRgb(70, 112, 44), linearRgb(112, 146, 58)],
      size: [0.066, 0.086],
      width: [0.6, 0.78],
      stray: 0,
    };
  // Across the hedge from one foot over the top to the other: height and depth, and which way it faces.
  const up = TALL - ROUND,
    arc = (Math.PI / 2) * ROUND,
    half = up + arc + WIDE - ROUND;
  const across = (u: number) => {
    const s = half * (1 - Math.abs(2 * u - 1)),
      face = u < 0.5 ? -1 : 1,
      a = clamp((s - up) / ROUND, 0, Math.PI / 2),
      over = Math.max(0, s - up - arc);
    return {
      y: Math.min(s, up) + Math.sin(a) * ROUND,
      z: face * (WIDE - ROUND + Math.cos(a) * ROUND - over),
      N: [0, Math.sin(a), face * Math.cos(a)],
    };
  };
  for (let i = 0; i < COUNT; i++) {
    const { y, z, N } = across((i + rng()) / COUNT),
      // Some start beyond the ends and are pushed back below, which keeps the rim full.
      x = mix(-0.55, 0.55, (i * 0.618034) % 1);
    shingle(leaves, rng, [x, y, z], normalize([rng(-0.2, 0.2), N[1], N[2] + rng(-0.1, 0.1)]), y / TALL, foliage);
  }
  for (let i = 0; i < 160; i++) {
    const [u, v] = spread(i),
      side = i % 2 ? 1 : -1,
      y = v * (TALL - 0.02),
      wide = y < up ? WIDE : WIDE - ROUND + Math.sqrt(ROUND ** 2 - (y - up) ** 2);
    shingle(leaves, rng, [side * END, y, mix(-wide, wide, u)], [side, 0.1, 0], y / TALL, foliage);
  }
  // The next hedge starts at the end. Leaves of both reach a little over it, or a dark groove shows between them.
  const reachTo = END + 0.009;
  for (const leaf of leaves) {
    const [x, , , long, ax, ay, az, width, nx, ny, nz] = leaf,
      B = normalize([ny * az - nz * ay, nz * ax - nx * az, nx * ay - ny * ax]),
      sides = Math.abs(B[0] * width * long) / 2,
      reach = [x, x + ax * long, x + 0.4 * ax * long + sides, x + 0.4 * ax * long - sides];
    leaf[0] += Math.max(0, -reachTo - Math.min(...reach)) - Math.max(0, Math.max(...reach) - reachTo);
  }
  return {
    solid: staticMesh(60, (M, I) => {
      const outline = [0, 0.27, 0.36, 0.42, 0.58, 0.64, 0.73, 1].map(across);
      outline[0].y = outline[7].y = ROOT;
      const core = (x: number, N?: number[]) => {
        for (const p of outline) vert(M, x, p.y, p.z, ...(N ?? p.N), p.y / TALL, 0, ...DARK_FOLIAGE, 0, 0);
        return M.n - outline.length;
      };
      const [a, b, left, right] = [
        core(-END + 0.004),
        core(END - 0.004),
        core(-END + 0.004, [-1, 0, 0]),
        core(END - 0.004, [1, 0, 0]),
      ];
      for (let i = 1; i < outline.length; i++) {
        I.push(a + i - 1, a + i, b + i, a + i - 1, b + i, b + i - 1);
        if (i > 1) for (const o of [left, right]) I.push(o, o + i - 1, o + i);
      }
    }),
    leaves: leafBatch(2, 1, leaves.length, shuffleByTwig(leaves, rng)),
    petals: null,
  };
}

/** A low mound in the shade under leaves that do not cover all of it. */
const mound = (r: number, h: number) => (M: Geometry, I: number[]) =>
  lathe(
    M,
    I,
    [0, 0, 0],
    [
      [r, ROOT],
      [r, -0.01],
      [r * 0.6, h * 0.7],
      [0, h],
    ],
    9,
    DARK_FOLIAGE[0],
    0,
    DARK_FOLIAGE[1],
    0.3,
  );

function azalea(): ItemModel {
  const rng = createRng(521),
    core: Dome = [0, 0, 0.315, 0.41, 595],
    H = core[3],
    petals: LeafData[] = [],
    model = roundBush(
      rng,
      [core],
      {
        colours: [linearRgb(38, 74, 42), linearRgb(66, 108, 52), linearRgb(108, 140, 66)],
        size: [0.062, 0.088],
        width: [0.5, 0.62],
        stray: 0.1,
      },
      2,
    );
  for (let i = 0; i < 28; i++) {
    const [u, v] = spread(i),
      t = mix(0.12, 0.98, v),
      a = u * TAU,
      out = coreRadius(core, a, t),
      N = normalize([Math.cos(a) * dome(t), t + 0.25, Math.sin(a) * dome(t)]),
      P = [Math.cos(a) * out, t * H, Math.sin(a) * out].map((w, j) => w + N[j] * 0.024),
      colour = mix3(linearRgb(214, 40, 116), linearRgb(240, 84, 150), rng());
    flower(petals, rng, P, N, rng(0.046, 0.056), colour);
  }
  return { ...model, petals: leafBatch(3, 1, petals.length, petals) };
}

/** Nine fronds from the middle, each a row of narrow leaves on both sides of a curve. */
function fern(): ItemModel {
  const rng = createRng(1213),
    FRONDS = 9,
    STEPS = 18,
    leaves: LeafData[] = [],
    fronds = Array.from({ length: FRONDS }, (_, f) => {
      const a = (f / FRONDS) * TAU + rng(-0.12, 0.12),
        [ca, sa] = [Math.cos(a), Math.sin(a)],
        reach = rng(0.4, 0.47),
        high = rng(0.36, 0.46);
      return {
        ca,
        sa,
        green: mix3(linearRgb(58, 112, 46), linearRgb(116, 160, 66), rng()),
        at(t: number) {
          const r = reach * t * (0.72 + 0.28 * t);
          return [ca * r, 0.01 + high * (1.9 * t - 1.55 * t * t), sa * r];
        },
      };
    });
  // All along every frond in wide steps, then between them: the first leaves alone still make whole fronds.
  for (let i = 0; i < STEPS; i++)
    for (const { ca, sa, green, at } of fronds) {
      const t = (2 + ((i * 11) % STEPS)) / (STEPS + 2),
        p = at(t),
        T = normalize(at(t + 0.02).map((v, j) => v - p[j])),
        long = 0.125 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) ** 0.8 * (1.05 - t * 0.4);
      for (const s of [1, -1])
        addLeaf(
          leaves,
          p,
          long,
          normalize([-sa * s + T[0] * 0.45, -0.12 + T[1] * 0.3, ca * s + T[2] * 0.45]),
          0.42,
          // Folded a little along the middle, as fronds are.
          [-T[0] * T[1] + sa * s * 0.6, 1, -T[2] * T[1] - ca * s * 0.6],
          clamp(0.3 + t * 0.6, 0, 1),
          scale3(green, rng(0.85, 1.15)),
          FERN,
        );
    }
  return {
    solid: staticMesh(100, mound(0.16, 0.035)),
    leaves: leafBatch(2, 1, leaves.length, leaves),
    petals: null,
  };
}

/** Three clumps of arching blades. */
function grass(): ItemModel {
  const rng = createRng(89),
    // The clump alone in front gets more of them, and all take turns, so few blades still stand on every side.
    turns = [0, 1, 2, 0, 1, 2, 2],
    clumps = [
      [-0.1, -0.08],
      [0.11, -0.07],
      [0.005, 0.1],
    ],
    leaves: LeafData[] = [];
  for (let i = 0; i < 150; i++) {
    const [x, z] = clumps[turns[i % turns.length]],
      a = ((i * 0.7549) % 1) * TAU,
      [ca, sa] = [Math.cos(a), Math.sin(a)],
      foot = rng(0.005, 0.045),
      lean = rng(0.12, 0.7),
      long = rng(0.24, 0.36) * (1 - 0.2 * lean);
    addLeaf(
      leaves,
      [x + ca * foot, -0.01, z + sa * foot],
      long,
      normalize([ca * lean, 1, sa * lean]),
      rng(0.065, 0.09),
      // Blades bend away from where they face: outwards.
      [-ca, 0.35, -sa],
      rng(0.6, 1),
      mix3(linearRgb(104, 142, 52), linearRgb(196, 198, 98), rng() * rng(0.4, 1)),
      GRASS,
    );
  }
  return {
    solid: null,
    leaves: leafBatch(3, 1, leaves.length, leaves),
    petals: null,
  };
}

/** Low leaves with twelve flowers above them on thin stalks. */
function flowers(seed: number, light: Vec, dark: Vec, greens: [Vec3, Vec3]): ItemModel {
  const rng = createRng(seed),
    COUNT = 100,
    leaves: LeafData[] = [],
    petals: LeafData[] = [];
  for (let i = 0; i < COUNT; i++) {
    const [u, v] = spread(i),
      a = u * TAU,
      r = 0.19 * Math.sqrt(v),
      b = a + rng(-0.7, 0.7);
    addLeaf(
      leaves,
      [Math.cos(a) * r, 0.045 * (1 - r / 0.25) + rng(0, 0.012), Math.sin(a) * r],
      rng(0.065, 0.095),
      normalize([Math.cos(b), rng(0.1, 0.65), Math.sin(b)]),
      rng(0.5, 0.65),
      [Math.cos(b) * 0.4 + rng(-0.8, 0.8), 1, Math.sin(b) * 0.4 + rng(-0.8, 0.8)],
      rng(0.45, 0.9),
      scale3(mix3(...greens, rng()), rng(0.8, 1.2)),
      LEAF,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.39996 + seed,
      r = 0.2 * Math.sqrt((i + 0.5) / 12),
      P = [Math.cos(a) * r, rng(0.1, 0.15), Math.sin(a) * r];
    // The stalk hangs from the flower, and goes with it in winter.
    addLeaf(petals, P, P[1], normalize([-P[0] * 2, -1, -P[2] * 2]), 0.08, [P[0], 0, P[2]], 0.8, greens[1], REED);
    flower(petals, rng, P, normalize([P[0] * 2, 1, P[2] * 2 + 0.1]), rng(0.042, 0.052), mix3(light, dark, rng()));
  }
  return {
    solid: staticMesh(100, mound(0.18, 0.045)),
    leaves: leafBatch(3, 1, leaves.length, leaves),
    petals: leafBatch(3, 1, petals.length, petals),
  };
}

/** Upright blades and five cattails. Their feet are under the water, or in the ground. */
function reeds(): ItemModel {
  const rng = createRng(661),
    FOOT = -0.3,
    leaves: LeafData[] = [];
  for (let i = 0; i < 26; i++) {
    // One in every quarter in turn, so that few of them still stand all around.
    const a = ((i + ((i * 0.618) % 1)) * TAU) / 4,
      r = 0.17 * Math.sqrt((i + 0.5) / 26),
      [ca, sa] = [Math.cos(a), Math.sin(a)],
      lean = rng(0.02, 0.2);
    addLeaf(
      leaves,
      [ca * r, FOOT, sa * r],
      rng(0.68, 0.88),
      normalize([ca * lean, 1, sa * lean]),
      rng(0.032, 0.042),
      [-ca + rng(-0.5, 0.5), 0.2, -sa + rng(-0.5, 0.5)],
      rng(0.7, 1),
      mix3(linearRgb(64, 112, 56), linearRgb(136, 164, 84), rng()),
      REED,
    );
  }
  return {
    solid: staticMesh(500, (M, I) => {
      for (let i = 0; i < 5; i++) {
        const a = i * 2.39996 + 0.8,
          r = 0.05 + 0.02 * i,
          y = rng(0.37, 0.46);
        lathe(
          M,
          I,
          [Math.cos(a) * r, 0, Math.sin(a) * r],
          [
            [0.004, FOOT],
            [0.004, y],
            [0.015, y + 0.008],
            [0.015, y + 0.085],
            [0.003, y + 0.095],
            [0.001, y + 0.13],
          ],
          6,
          3,
          0,
        );
      }
    }),
    leaves: leafBatch(3, 1, leaves.length, leaves),
    petals: null,
  };
}

export const plants: Models = {
  bush: () => roundBush(createRng(311), [[0, 0, 0.225, 0.312, 281]], SHRUB),
  bushBig: () =>
    roundBush(
      createRng(419),
      [
        [-0.07, -0.08, 0.32, 0.61, 420],
        [0.21, 0.13, 0.24, 0.42, 250],
        [-0.17, 0.24, 0.19, 0.27, 150],
      ],
      {
        colours: [linearRgb(30, 66, 44), linearRgb(58, 100, 58), linearRgb(104, 142, 78)],
        size: [0.08, 0.115],
        width: [0.5, 0.64],
        stray: 0.25,
      },
    ),
  hedge,
  azalea,
  fern,
  grass,
  flowersPink: () =>
    flowers(149, linearRgb(248, 150, 196), linearRgb(226, 86, 156), [linearRgb(56, 104, 48), linearRgb(98, 142, 62)]),
  flowersWhite: () =>
    flowers(263, linearRgb(250, 250, 244), linearRgb(226, 228, 220), [linearRgb(44, 90, 58), linearRgb(80, 126, 78)]),
  reeds,
};
