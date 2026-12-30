/** Lanterns, bridges and other things somebody made, and the flat rock. */
import { BRIDGE_Y } from '@/domain/garden/catalog';
import { type Geometry, STRIDE, staticMesh, vert } from '@/engine/mesh';
import { lantern } from '@/scenes/actors/lamps';
import { lathe, tube } from '@/scenes/builders';
import { stoneLantern } from '@/scenes/decor';
import type { Models } from '@/scenes/items';
import { type Finish, pen, snowman, torii } from '@/scenes/props';
import { createRng } from '@/scenes/random';
import { TAU, type Vec, clamp, mix, normalize } from '@/shared/math';

/** Materials of the solid shader with their variety. Wood of variety 0.3 has no moss, stone of 0.55 only some. */
const CLEAN_WOOD: Finish = [1, 0.3],
  POLE: Finish = [3, 0],
  STONE: Finish = [2, 0.55],
  BARE_STONE: Finish = [2, 1.3],
  BAMBOO = 3.1,
  BLACK: Finish = [2.97, 1],
  CLOTH: Finish = [2.97, 7];
/** What stands on land goes this deep, so it does not float on the slope of a bank. */
const ROOT = -0.1,
  /** The deepest bed of a pond. */
  BED = -0.6;

const solid = (maxVertices: number, build: (M: Geometry, I: number[]) => void) => () => ({
  solid: staticMesh(maxVertices, build),
  leaves: null,
  petals: null,
});

/** Two triangles between four corners, facing away from `inside`. */
function quad(M: Geometry, I: number[], p: Vec[], inside: Vec, [mat, variety]: Finish, uv: Vec[]) {
  const [a, b, , d] = p,
    e = b.map((v, j) => v - a[j]),
    f = d.map((v, j) => v - a[j]),
    n = normalize([e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]),
    out = n.reduce((sum, v, j) => sum + v * (a[j] + p[2][j] - 2 * inside[j]), 0) < 0 ? -1 : 1,
    s = M.n;
  p.forEach((q, i) => vert(M, ...q, ...n.map((v) => v * out), ...uv[i], mat, variety, 0, 0));
  I.push(s, s + 1, s + 2, s, s + 2, s + 3);
}

/** Texture beyond the nails that the wood shader drives into planks, in metres. */
const NO_NAILS = (across: number, along: number, size: Vec) => [across * size[0], 0.6 + along * size[1]];

/** Longest side of a triangle, in metres. Depth is only right at the corners, so larger ones would hide their neighbours. */
const LONGEST = 0.8;

/**
 * A piece of timber: a box with these half sizes around `c`, its grain along the longest side. `bend` moves points of
 * the box around its own middle. `uv` answers the texture for 0..1 across and along the grain.
 */
function timber(
  M: Geometry,
  I: number[],
  c: Vec,
  half: Vec,
  finish: Finish,
  bend: (p: Vec) => Vec = (p) => p,
  uv: (across: number, along: number, size: Vec) => Vec = NO_NAILS,
) {
  const grain = half.indexOf(Math.max(...half)),
    CORNERS = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
  for (const axis of [0, 1, 2])
    for (const side of [-1, 1]) {
      const long = axis === grain ? (axis + 1) % 3 : grain,
        wide = 3 - axis - long,
        parts = Math.ceil((half[long] * 2) / LONGEST);
      for (let i = 0; i < parts; i++) {
        const part = CORNERS.map(([across, along]) => [across, (i + along) / parts]);
        quad(
          M,
          I,
          part.map(([across, along]) => {
            const p = [0, 0, 0];
            p[axis] = side * half[axis];
            p[wide] = (across * 2 - 1) * half[wide];
            p[long] = (along * 2 - 1) * half[long];
            return bend(p).map((v, j) => v + c[j]);
          }),
          c,
          finish,
          // The ends show one spot of the grain.
          part.map(([across, along]) => uv(across, axis === grain ? 0.3 : along, [half[wide] * 2, half[long] * 2])),
        );
      }
    }
}

/** A paper window, `out` metres from the axis on the side `turn`. */
function pane(M: Geometry, I: number[], turn: number, out: number, y: Vec, half: number) {
  const c = Math.cos((turn * TAU) / 4),
    s = Math.sin((turn * TAU) / 4),
    at = (across: number, h: number) => [s * out + c * across, h, c * out - s * across];
  quad(
    M,
    I,
    [at(-half, y[0]), at(half, y[0]), at(half, y[1]), at(-half, y[1])],
    [0, y[0], 0],
    [5, 0.5],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  );
}

/** A stone lantern for the waterside: a wide roof close to the ground, on three legs. */
function lowLantern(M: Geometry, I: number[]) {
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU + 0.5,
      at = (r: number, y: number) => [Math.cos(a) * r, y, Math.sin(a) * r];
    tube(
      M,
      I,
      [at(0.15, ROOT + 0.01), at(0.142, 0.0), at(0.118, 0.06), at(0.075, 0.1)],
      0.026,
      0.034,
      2,
      2,
      7,
      STONE[1],
    );
  }
  const ring = (y: number, profile: number[][], n: number, turn = 0) =>
    lathe(M, I, [0, y, 0], profile, n, STONE[0], turn, STONE[1]);
  ring(0.085, [[0.06, 0], [0.12, 0.004], [0.126, 0.024], [0.1, 0.034], [0, 0.034]], 12); // prettier-ignore
  ring(0.115, [[0.104, 0], [0.104, 0.115]], 4, TAU / 8); // prettier-ignore
  for (let k = 0; k < 4; k++) pane(M, I, k, 0.0745, [0.128, 0.218], 0.056);
  ring(0.222, [[0.09, 0.006], [0.172, -0.008], [0.178, 0.006], [0.135, 0.032], [0.08, 0.052], [0.03, 0.062]], 18); // prettier-ignore
  ring(0.28, [[0.022, 0], [0.032, 0.014], [0.03, 0.028], [0.016, 0.046], [0, 0.06]], 10); // prettier-ignore
}

/** A paper lantern under a gabled roof, on a wooden post. */
function postLantern(M: Geometry, I: number[]) {
  const post = 0.6,
    tall = 0.115,
    half = 0.056,
    eaves = post + tall + 0.01;
  lathe(M, I, [0, 0, 0], [[0.06, ROOT], [0.052, 0.016], [0.03, 0.03], [0, 0.03]], 10, STONE[0], 0, STONE[1]); // prettier-ignore
  timber(M, I, [0, post / 2, 0], [0.018, post / 2, 0.018], POLE);
  timber(M, I, [0, post - 0.034, 0], [0.012, 0.01, 0.062], POLE);
  timber(M, I, [0, post - 0.034, 0], [0.062, 0.01, 0.012], POLE);
  timber(M, I, [0, post - 0.012, 0], [0.07, 0.012, 0.07], CLEAN_WOOD);
  for (let k = 0; k < 4; k++) pane(M, I, k, half, [post, post + tall], half);
  for (const x of [-half, half])
    for (const z of [-half, half]) timber(M, I, [x, post + tall / 2, z], [0.007, tall / 2, 0.007], POLE);
  // The gable, closed below the roof.
  const rise = 0.05;
  timber(M, I, [0, eaves + rise / 2 - 0.01, 0], [0.07, rise / 2, 0.075], POLE, ([x, y, z]) => [x, y, y > 0 ? 0 : z]);
  for (const s of [-1, 1])
    timber(M, I, [0, eaves + rise / 2, s * 0.045], [0.1, 0.007, 0.056], CLEAN_WOOD, ([x, y, z]) => [
      x,
      y - (s * z * rise) / 0.09,
      z,
    ]);
  timber(M, I, [0, eaves + rise + 0.012, 0], [0.108, 0.008, 0.012], POLE);
}

/** Glowing mushrooms, the tallest in the middle. */
function mushrooms(M: Geometry, I: number[]) {
  const rng = createRng(77);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.39996 + rng(-0.2, 0.2),
      q = 0.05 * Math.sqrt(i),
      x = Math.cos(a) * q,
      z = Math.sin(a) * q,
      h = mix(0.14, 0.06, i / 5) * rng(0.9, 1.1),
      r = mix(0.057, 0.036, i / 5) * rng(0.9, 1.1),
      variety = rng();
    lathe(M, I, [x, 0, z], [[0.011, ROOT], [0.008, h * 0.5], [0.007, h]], 5, 2.7, 0, variety); // prettier-ignore
    const cap = M.n;
    lathe(
      M,
      I,
      [x + 0.004 * Math.cos(a), h - 0.004, z],
      [
        [r * 0.92, 0],
        [r, 0.17 * r],
        [r * 0.86, 0.45 * r],
        [r * 0.5, 0.73 * r],
        [0, 0.85 * r],
      ],
      9,
      2.7,
      0,
      variety,
    );
    // The shader tells the cap by the first number, and how high on it by the second.
    for (let v = cap; v < M.n; v++) {
      M.d[v * STRIDE + 6] = 1;
      M.d[v * STRIDE + 7] = clamp((M.d[v * STRIDE + 1] - h + 0.004) / (0.85 * r), 0, 1);
    }
  }
}

/** The red paper umbrella of the classic bridge. It leans, and its foot is off the middle so that the paper is not. */
function umbrella(M: Geometry, I: number[]) {
  const U = normalize([-0.16, 1, 0.1]),
    X = normalize([U[1], -U[0], 0]),
    Z = [U[1] * X[2] - U[2] * X[1], U[2] * X[0] - U[0] * X[2], U[0] * X[1] - U[1] * X[0]],
    at = (r: number, h: number, a: number) =>
      [0.045, 0, -0.028].map((q, j) => q + U[j] * h + (X[j] * Math.cos(a) + Z[j] * Math.sin(a)) * r),
    rings = 7,
    ribs = 28,
    s = M.n;
  for (let i = 0; i <= rings; i++)
    for (let k = 0; k <= ribs * 2; k++) {
      const u = i / rings,
        a = (k / ribs / 2) * TAU,
        r = 0.33 * u * (1 - 0.018 * u * (k % 2)),
        n = U.map((v, j) => v + (X[j] * Math.cos(a) + Z[j] * Math.sin(a)) * (0.25 + 0.35 * u));
      vert(M, ...at(r, 0.66 - 0.135 * u ** 1.35, a), ...n, u, k / ribs / 2, 3.3, 0, 0, 0);
      if (i && k) {
        const o = s + i * (ribs * 2 + 1) + k,
          p = o - ribs * 2 - 1;
        I.push(p - 1, o - 1, p, p, o - 1, o);
      }
    }
  tube(M, I, [at(0, -0.07, 0), at(0, 0.705, 0)], 0.0095, 0.0095, POLE[0], 1, 8, POLE[1]);
}

/** A low bench of three planks with a red cloth over the middle. */
function bench(M: Geometry, I: number[]) {
  const top = 0.22,
    thick = 0.026;
  for (const i of [-1, 0, 1])
    timber(M, I, [0, top - thick / 2, i * 0.142], [0.47, thick / 2, 0.066], CLEAN_WOOD, undefined, (across, along) => [
      i * 0.3 + across * 0.13,
      0.6 + along,
    ]);
  for (const x of [-0.37, 0.37]) {
    timber(M, I, [x, top - thick - 0.018, 0], [0.02, 0.018, 0.19], POLE);
    for (const z of [-0.155, 0.155])
      timber(M, I, [x, (top - thick + ROOT) / 2, z], [0.022, (top - thick - ROOT) / 2, 0.022], POLE);
  }
  // The cloth runs up the back, over the planks and down the front.
  const edge = 0.215,
    hang = 0.085,
    lie = top + 0.004,
    { surface } = pen(M, I);
  for (const s of [-1, 1])
    surface(
      8,
      2,
      (u, v) => [mix(-0.17, 0.17, u), lie - hang * v, s * (edge + 0.006 * v * Math.sin(u * 19 + s))],
      [0, lie, 0],
      CLOTH,
    );
  surface(1, 3, (u, v) => [mix(-0.17, 0.17, u), lie, mix(-edge, edge, v)], [0, 0, 0], CLOTH);
}

/** A round stone basin full of water, with a bamboo ladle lying across it. */
function basin(M: Geometry, I: number[]) {
  lathe(
    M,
    I,
    [0, 0, 0],
    [
      [0.15, ROOT],
      [0.172, 0],
      [0.196, 0.07],
      [0.2, 0.13],
      [0.188, 0.178],
      [0.17, 0.192],
      [0.15, 0.188],
      [0.138, 0.15],
    ],
    20,
    STONE[0],
    0,
    STONE[1],
    0.1,
  );
  // Rings on the water catch the light.
  pen(M, I).surface(
    12,
    16,
    (u, v) => [Math.cos(v * TAU) * 0.146 * u, 0.166 + 0.0028 * Math.sin(u * 17), Math.sin(v * TAU) * 0.146 * u],
    [0, 0, 0],
    BLACK,
  );
  const lie = 0.202;
  tube(M, I, [[0.075, lie + 0.012, 0.03], [-0.235, lie, -0.09]], 0.0075, 0.006, BAMBOO, 1, 7, 5); // prettier-ignore
  const cup = [0.1, lie - 0.02, 0.04];
  lathe(M, I, cup, [[0.026, 0], [0.03, 0.004], [0.032, 0.05], [0.027, 0.05], [0.026, 0.03]], 10, BAMBOO, 0, 0.8); // prettier-ignore
  lathe(M, I, cup, [[0.027, 0.034], [0, 0.034]], 10, BLACK[0], 0, BLACK[1]); // prettier-ignore
}

/** A wooden bridge along z, level all the way, because things may stand anywhere on it. */
function bridge(M: Geometry, I: number[], long: number) {
  const rng = createRng(41),
    planks = Math.round(long / 0.143),
    deep = long / planks,
    thick = 0.028,
    below = BRIDGE_Y - thick,
    end = long / 2;
  for (let i = 0; i < planks; i++) {
    const wide = 0.362 + rng(-0.004, 0.008);
    timber(
      M,
      I,
      [0, BRIDGE_Y - thick / 2 + rng(-0.003, 0.003), -end + (i + 0.5) * deep],
      [wide, thick / 2, deep / 2 - 0.004],
      [1, rng()],
      undefined,
      // The shader drives nails into eleven planks for every 1.6, near both ends of 0.55.
      (across, along) => [((i + across) / 11) * 1.6, along * 0.55],
    );
  }
  for (const x of [-0.325, 0.325]) timber(M, I, [x, below - 0.04, 0], [0.022, 0.04, end - 0.01], CLEAN_WOOD);
  // Boards close the ends, into the ground or down to the water.
  for (const s of [-1, 1])
    timber(M, I, [0, (below + ROOT) / 2, s * (end - 0.022)], [0.35, (below - ROOT) / 2, 0.014], CLEAN_WOOD);
  for (let i = 0; i <= Math.round(long); i++)
    for (const x of [-0.375, 0.375]) {
      const z = (i / Math.round(long) - 0.5) * (long - 0.14);
      lathe(M, I, [x, 0, z], [[0.03, BED], [0.03, 0], [0.03, 0.2], [0.024, 0.222], [0, 0.226]], 10, POLE[0], 0, POLE[1]); // prettier-ignore
    }
}

export const decorations: Models = {
  // Its foot reaches into the slope of a bank.
  stoneLantern: solid(1000, (M, I) => stoneLantern(M, I, 0, 0, 0.07)),
  lowLantern: solid(1500, lowLantern),
  postLantern: solid(600, postLantern),
  paperLantern: solid(200, (M, I) => {
    lantern(0, 0, 0, 0.125, 0.17, 0, -1, M, I);
    timber(M, I, [0, -0.028, 0], [0.066, 0.03, 0.066], CLEAN_WOOD);
  }),
  mushrooms: solid(1200, mushrooms),
  umbrella: solid(700, umbrella),
  bench: solid(500, bench),
  basin: solid(900, basin),
  snowman: solid(1500, (M, I) => snowman(M, I, [0, 0, 0], 1, 0.46)),
  bridge: solid(1500, (M, I) => bridge(M, I, 2)),
  bridgeLong: solid(2000, (M, I) => bridge(M, I, 3)),
  // So high that its posts reach the bed.
  torii: solid(1500, (M, I) => torii(M, I, [0, 0.696, 0], 0, 0.46)),
  flatRock: solid(
    1500,
    (M, I) =>
    lathe(M, I, [0, 0, 0], [[0.25, BED], [0.24, -0.22], [0.225, -0.07], [0.19, 0.025], [0.115, 0.065], [0, 0.073]], 24, BARE_STONE[0], 0, BARE_STONE[1], 0.42), // prettier-ignore
  ),
};
