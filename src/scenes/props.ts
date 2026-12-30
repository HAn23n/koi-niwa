/**
 * Things that stand in the garden when switched on: the red gate in the water, the snowman and the stones of the
 * waterfall, all in materials of the solid shader, plus the falling water, which moves and so is drawn every frame.
 */
import { SNOWMAN_SPOTS, TORII, TORII_TURN } from '@/domain/pond';
import { ground } from '@/domain/terrain';
import { FALL, FALL_DIR } from '@/domain/waterfall';
import { type Geometry, type Mesh, STRIDE, staticMesh, vert } from '@/engine/mesh';
import { type Vec, TAU, clamp, hash, mix, normalize, valueNoise } from '@/shared/math';

export interface Props {
  torii: Mesh;
  /** One for each of its spots. */
  snowman: Mesh[];
  rocks: Mesh;
  water: Mesh;
}

let built: Props | null = null;
export const props = () =>
  (built ??= {
    torii: buildTorii(),
    snowman: SNOWMAN_SPOTS.map(buildSnowman),
    rocks: buildRocks(),
    water: buildWater(),
  });

/** A material of the solid shader and its variety. Number 2.97 is "painted": the variety says with what. */
export type Finish = readonly [material: number, variety: number];
const VERMILION: Finish = [2.97, 0],
  BLACK: Finish = [2.97, 1],
  STRAW: Finish = [2.97, 2],
  ROPE: Finish = [2.97, 3],
  PAPER: Finish = [2.97, 4],
  CARROT: Finish = [2.97, 5],
  CHARCOAL: Finish = [2.97, 6],
  SCARF: Finish = [2.97, 7],
  GOLD: Finish = [2.97, 8],
  TWIG: Finish = [2.97, 9],
  SNOW: Finish = [2.9, 0];

const AXES = [0, 1, 2];
const cross = (a: Vec, b: Vec) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a: Vec, b: Vec) => a.map((q, j) => q - b[j]);
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A point on the unit ball, from the top (u = 0) to the bottom. */
const direction = (u: number, v: number) => {
  const th = u * Math.PI,
    ph = v * TAU;
  return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
};

/** A pen that draws into one mesh. `fine` scales how finely round things are divided. */
export function pen(M: Geometry, I: number[], fine = 1) {
  /** A smooth surface given by a function of two numbers 0..1, with normals that point away from `inside`. */
  const surface = (
    alongU: number,
    alongV: number,
    at: (u: number, v: number) => Vec,
    inside: Vec,
    [mat, variety]: Finish,
  ) => {
    const s = M.n,
      e = 0.004,
      nu = Math.max(1, Math.round(alongU * fine)),
      // Three sides are the fewest that still go around something.
      nv = Math.max(Math.min(3, alongV), Math.round(alongV * fine));
    for (let i = 0; i <= nu; i++)
      for (let k = 0; k <= nv; k++) {
        const u = i / nu,
          v = k / nv,
          p = at(u, v),
          // Just inside the ends, so that a closed tip still has a direction.
          w = clamp(u, 2 * e, 1 - 2 * e),
          n = cross(minus(at(w + e, v), at(w - e, v)), minus(at(w, v + e), at(w, v - e))),
          l = (Math.hypot(...n) || 1) * (dot(n, minus(p, inside)) < 0 ? -1 : 1);
        vert(M, p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, u, v, mat, variety, 0, 0, 0, 0);
      }
    grid(I, s, nu, nv);
  };

  /** A round rod from `a` to `b`, closed at both ends. */
  const rod = (a: Vec, b: Vec, r0: number, r1: number, finish: Finish, nv = 14) => {
    const F = normalize(minus(b, a)),
      S = normalize(cross(F, Math.abs(F[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])),
      U = cross(S, F),
      ring = (t: number, r: number, v: number) =>
        AXES.map((j) => mix(a[j], b[j], t) + (S[j] * Math.cos(v * TAU) + U[j] * Math.sin(v * TAU)) * r),
      middle = AXES.map((j) => (a[j] + b[j]) / 2);
    surface(4, nv, (u, v) => ring(u, mix(r0, r1, u), v), middle, finish);
    surface(1, nv, (u, v) => ring(1, r1 * (1 - u), v), middle, finish);
    surface(1, nv, (u, v) => ring(0, r0 * (1 - u), v), middle, finish);
  };

  /** A beam along x. Its ends may lift like the top of a shrine gate, and lean so that the upper edge is longer. */
  const beam = (c: Vec, w: number, h: number, d: number, finish: Finish, lift = 0, lean = 0) => {
    const at = (u: number, y: number, z: number) => {
        const k = u * 2 - 1;
        return [
          c[0] + k * (w / 2 + lean * (y + 1)),
          c[1] + (y * h) / 2 + lift * Math.abs(k) ** 2.6,
          c[2] + (z * d) / 2,
        ];
      },
      n = lift ? 12 : 1;
    for (let i = 0; i < n; i++) {
      const part = (u: number) => (i + u) / n,
        inside = at((i + 0.5) / n, 0, 0);
      for (const s of [1, -1]) {
        surface(1, 1, (u, v) => at(part(u), v * 2 - 1, s), inside, finish);
        surface(1, 1, (u, v) => at(part(u), s, v * 2 - 1), inside, finish);
      }
    }
    for (const s of [0, 1]) surface(1, 1, (u, v) => at(s, u * 2 - 1, v * 2 - 1), c, finish);
  };

  const ball = (c: Vec, r: Vec, finish: Finish, rough = 0, nu = 18, nv = 26) =>
    surface(
      nu,
      nv,
      (u, v) => {
        const d = direction(u, v),
          k = 1 + rough * (valueNoise(d[0] * 2.3 + d[1] * 3.1 + c[0] * 7, d[2] * 2.7 + c[2] * 5) - 0.5);
        return d.map((q, j) => c[j] + q * r[j] * k);
      },
      c,
      finish,
    );

  /** A boulder: a lumpy ball with a few flat faces broken off. */
  const stone = (c: Vec, r: Vec, seed: number) => {
    const faces = Array.from({ length: 11 }, (_, i) => {
      const y = hash(seed, i) * 1.9 - 0.95,
        a = hash(seed + 3, i) * TAU,
        out = Math.sqrt(1 - y * y);
      return { way: [out * Math.cos(a), y, out * Math.sin(a)], far: 0.7 + 0.2 * hash(seed + 5, i) };
    });
    surface(
      20,
      30,
      (u, v) => {
        const d = direction(u, v);
        let k = 0.86 + 0.26 * valueNoise(d[0] * 1.7 + seed, d[1] * 1.7 + d[2] * 1.4 + seed);
        for (const { way, far } of faces) {
          const facing = dot(d, way);
          if (facing > 0) k = Math.min(k, far / facing);
        }
        k += 0.05 * (valueNoise(d[0] * 6 + seed, d[2] * 6 + d[1] * 5) - 0.5);
        return d.map((q, j) => c[j] + q * r[j] * k);
      },
      c,
      [2, (seed * 0.37) % 1],
    );
  };
  return { surface, rod, beam, ball, stone };
}

/** Triangles of a grid of (nu + 1) x (nv + 1) vertices that starts at `s`. */
function grid(I: number[], s: number, nu: number, nv: number) {
  for (let i = 0; i < nu; i++)
    for (let k = 0; k < nv; k++) {
      const o = s + i * (nv + 1) + k,
        p = o + nv + 1;
      I.push(o, p, o + 1, o + 1, p, p + 1);
    }
}

const buildTorii = () => staticMesh(4200, (M, I) => torii(M, I, TORII, TORII_TURN));

/** A gate standing in the shallows, with a rope of rice straw and folded paper streamers. */
/** Built along x at a height of 58 cm, then brought to its size and turned. */
export function torii(M: Geometry, I: number[], [x, height, z]: Vec, turn: number, fine = 1) {
  const { surface, rod, beam } = pen(M, I, fine),
    top = 0.58;
  for (const s of [-1, 1]) {
    // The posts lean towards each other.
    rod([x + s * 0.2, -0.5, z], [x + s * 0.168, top - 0.05, z], 0.0265, 0.0215, VERMILION, 18);
    rod([x + s * 0.2, -0.5, z], [x + s * 0.194, 0.055, z], 0.033, 0.0315, BLACK, 18);
    rod([x + s * 0.17, top - 0.062, z], [x + s * 0.169, top - 0.05, z], 0.031, 0.031, BLACK, 18);
    // Wedges that hold the tie beam.
    for (const d of [-1, 1]) beam([x + s * 0.177 + d * 0.03, top - 0.128, z], 0.012, 0.013, 0.05, BLACK);
  }
  beam([x, top - 0.032, z], 0.5, 0.034, 0.05, VERMILION, 0.034, 0.004);
  beam([x, top - 0.004, z], 0.55, 0.024, 0.072, BLACK, 0.038, 0.008);
  beam([x, top - 0.15, z], 0.47, 0.03, 0.028, VERMILION);
  beam([x, top - 0.092, z + 0.002], 0.062, 0.086, 0.022, GOLD);
  beam([x, top - 0.092, z + 0.009], 0.05, 0.074, 0.022, BLACK);
  // The rope sags between the posts, thickest in the middle.
  const rope = (u: number) => [x + (u - 0.5) * 0.35, top - 0.185 - 0.045 * Math.sin(u * Math.PI), z + 0.03];
  for (let i = 0; i < 14; i++) {
    const part = (u: number) => (i + u) / 14;
    surface(
      2,
      10,
      (u, v) => {
        const c = rope(part(u)),
          r = 0.006 + 0.008 * Math.sin(part(u) * Math.PI);
        return [c[0], c[1] + Math.sin(v * TAU) * r, c[2] + Math.cos(v * TAU) * r];
      },
      rope(part(0.5)),
      ROPE,
    );
  }
  // Paper streamers, folded in zigzags.
  for (const u of [0.2, 0.4, 0.6, 0.8]) {
    const c = rope(u);
    for (let i = 0; i < 4; i++) {
      const cx = c[0] + (i % 2 ? 0.0075 : -0.0045),
        y = c[1] - 0.01 - i * 0.017;
      surface(
        1,
        1,
        (p, q) => [cx + (p - 0.5) * 0.02, y - q * 0.022 + (p - 0.5) * 0.008, c[2] + 0.014 + i * 0.002],
        [cx, y, z - 1],
        PAPER,
      );
    }
  }
  const k = height / top,
    c = Math.cos(turn),
    s = Math.sin(turn);
  for (let o = 0; o < M.n * STRIDE; o += STRIDE) {
    const dx = (M.d[o] - x) * k,
      dz = (M.d[o + 2] - z) * k,
      nx = M.d[o + 3],
      nz = M.d[o + 5];
    M.d[o] = x + dx * c - dz * s;
    M.d[o + 1] *= k;
    M.d[o + 2] = z + dx * s + dz * c;
    M.d[o + 3] = nx * c - nz * s;
    M.d[o + 5] = nx * s + nz * c;
  }
}

/** Shrunk to fit between the lantern and the bamboo. */
const buildSnowman = ([x, z, up]: Vec) => staticMesh(5200, (M, I) => snowman(M, I, [x, ground(x, z) + up, z], 0.8));

/** Two balls of snow in a wide straw hat, 47 cm high before `size`. */
export function snowman(M: Geometry, I: number[], [x, y, z]: Vec, size: number, fine = 1) {
  const { surface, rod, ball } = pen(M, I, fine),
    head = y + 0.315;
  ball([x, y + 0.11, z], [0.155, 0.14, 0.15], SNOW, 0.09, 22, 32);
  ball([x, head, z], [0.112, 0.103, 0.108], SNOW, 0.07, 22, 32);
  const face = (a: number, h: number, r: number, wide: number) =>
    ball(
      [x + Math.sin(a) * r * Math.cos(h), head + Math.sin(h) * r, z + Math.cos(a) * r * Math.cos(h)],
      [wide, wide * 1.1, wide * 0.7],
      CHARCOAL,
      0.3,
      7,
      10,
    );
  for (const s of [-1, 1]) face(s * 0.36, 0.2, 0.106, 0.0125);
  for (let i = -2; i <= 2; i++) face(i * 0.17, -0.27 + 0.035 * i * i, 0.107, 0.006);
  rod([x, head - 0.004, z + 0.095], [x + 0.012, head - 0.014, z + 0.185], 0.0155, 0.002, CARROT, 12);
  for (const h of [0.1, 0.165])
    ball([x, y + h, z + 0.146 - 0.35 * Math.abs(h - 0.12)], [0.013, 0.013, 0.01], CHARCOAL, 0.3, 7, 10);
  // Scarf, wound once with one end hanging.
  const neck = y + 0.222;
  for (let i = 0; i < 12; i++) {
    const wound = (u: number, r: number, h: number) => {
      const a = ((i + u) / 12) * TAU;
      return [x + Math.cos(a) * r, neck + h + 0.006 * Math.sin(a * 2), z + Math.sin(a) * r];
    };
    surface(
      3,
      10,
      (u, v) => wound(u, 0.092 + 0.02 * Math.cos(v * TAU), 0.022 * Math.sin(v * TAU)),
      wound(0.5, 0.092, 0),
      SCARF,
    );
  }
  surface(
    8,
    4,
    (u, v) => [
      x + 0.052 + (v - 0.5) * (0.042 + 0.012 * u) + 0.012 * u,
      neck - 0.005 - 0.125 * u,
      z + 0.106 + 0.052 * Math.sin(Math.min(1, u * 1.4) * 1.5),
    ],
    [x, neck, z],
    SCARF,
  );
  surface(
    8,
    36,
    (u, v) => {
      const r = 0.16 * u,
        a = v * TAU;
      return [x + Math.cos(a) * r, head + 0.158 - 0.092 * u ** 1.25, z - 0.03 + Math.sin(a) * r];
    },
    [x, head - 0.2, z],
    STRAW,
  );
  // Arms of twigs, each with two fingers.
  for (const s of [-1, 1]) {
    const hand = [x + s * 0.265, y + 0.255, z + 0.05];
    rod([x + s * 0.13, y + 0.16, z + 0.02], hand, 0.0075, 0.005, TWIG, 7);
    rod(hand, [hand[0] + s * 0.045, hand[1] + 0.012, hand[2]], 0.0045, 0.002, TWIG, 6);
    rod(hand, [hand[0] + s * 0.012, hand[1] + 0.05, hand[2]], 0.0045, 0.002, TWIG, 6);
  }
  for (let i = 0; i < M.n; i++)
    [x, y, z].forEach((q, j) => (M.d[i * STRIDE + j] = q + (M.d[i * STRIDE + j] - q) * size));
}

/** A place near the waterfall: how far the way the water runs, how high, and how far across. */
const nearFall = (along: number, y: number, across: number) => [
  FALL[0] + FALL_DIR[0] * along - FALL_DIR[1] * across,
  y,
  FALL[1] + FALL_DIR[1] * along + FALL_DIR[0] * across,
];

const buildRocks = () =>
  staticMesh(8000, (M, I) => {
    const { stone } = pen(M, I);
    for (const [along, y, across, a, b, c, seed] of [
      // The stone the water runs over, two uprights beside it and the step half way down.
      [-0.32, 0.13, 0, 0.2, 0.3, 0.2, 3],
      [-0.23, 0.17, -0.19, 0.13, 0.33, 0.13, 8],
      [-0.2, 0.12, 0.2, 0.14, 0.29, 0.13, 14],
      [-0.09, 0.02, 0.01, 0.15, 0.14, 0.15, 21],
      // Lower ones around the foot.
      [-0.07, 0.03, -0.27, 0.13, 0.13, 0.12, 27],
      [-0.03, 0.01, 0.27, 0.13, 0.12, 0.11, 33],
      [0.05, -0.02, -0.15, 0.07, 0.06, 0.06, 41],
      [0.07, -0.02, 0.17, 0.06, 0.055, 0.07, 46],
      [-0.38, 0.08, 0.34, 0.15, 0.19, 0.15, 52],
      [-0.4, 0.09, -0.35, 0.16, 0.2, 0.14, 59],
    ])
      stone(nearFall(along, y, across), [a, b, c], seed);
  });

/** The way of the water, from the spring to the pond: distance along, height, half the width. */
const COURSE = [
  [-0.37, 0.405, 0.03],
  [-0.27, 0.41, 0.042],
  [-0.19, 0.398, 0.048],
  [-0.135, 0.34, 0.05],
  [-0.105, 0.24, 0.054],
  [-0.085, 0.172, 0.06],
  [-0.045, 0.152, 0.068],
  [0.0, 0.136, 0.076],
  [0.035, 0.092, 0.083],
  [0.055, 0.035, 0.088],
  [0.065, -0.005, 0.092],
];

/** Two leaps of water with a step between them, and the foam where it lands. */
const buildWater = () =>
  staticMesh(700, (M, I) => {
    const nv = 10,
      rows = (COURSE.length - 1) * 3;
    for (let i = 0; i <= rows; i++) {
      const at = Math.min(COURSE.length - 1.001, i / 3),
        a = COURSE[at | 0],
        b = COURSE[(at | 0) + 1],
        [along, y, half] = a.map((q, j) => mix(q, b[j], at % 1)),
        run = b[0] - a[0],
        fall = a[1] - b[1],
        l = Math.hypot(run, fall);
      for (let k = 0; k <= nv; k++) {
        const v = k / nv,
          c = (v - 0.5) * 2,
          p = nearFall(along + 0.012 * (1 - c * c), y + 0.006 * (1 - c * c), c * half);
        vert(
          M,
          p[0],
          p[1],
          p[2],
          (FALL_DIR[0] * fall) / l,
          run / l,
          (FALL_DIR[1] * fall) / l,
          i / rows,
          v,
          3.8,
          0,
          0,
          0,
          0,
          0,
        );
      }
    }
    grid(I, 0, rows, nv);
    const foam = M.n;
    for (let i = 0; i <= 5; i++)
      for (let k = 0; k <= 24; k++) {
        const r = i / 5,
          a = (k / 24) * TAU,
          p = nearFall(0.1 + Math.cos(a) * r * 0.13, 0.006, Math.sin(a) * r * 0.17);
        vert(M, p[0], p[1], p[2], 0, 1, 0, Math.cos(a) * r, Math.sin(a) * r, 3.8, 1, 0, 0, 0, 0);
      }
    grid(I, foam, 5, 24);
  });
