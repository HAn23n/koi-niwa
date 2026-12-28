/**
 * The trees that stand in sakura, autumn and winter: trunks, far boughs, weeping branches, and the paper umbrella.
 * Autumn and winter grow on the same boughs, so they need this data even though they show no blossom.
 */
import { deckPoint, onDeck, shoreDist } from '@/domain/pond';
import { ground, mound } from '@/domain/terrain';
import { type Geometry, type LeafData, STRIDE, staticMesh, vert } from '@/engine/mesh';
import { addLeaf, shuffleByTwig } from '@/scenes/builders';
import type { Twigs } from '@/scenes/ground';
import { createRng } from '@/scenes/random';
import { TAU, clamp, linearRgb, mix, mix3, normalize, scale3, valueNoise } from '@/shared/math';
import { atD, onScreen, toWorld } from '@/shared/projection';

interface Draft {
  g: Geometry;
  idx: number[];
}
const draft = (max: number): Draft => ({ g: { d: new Float32Array(max * STRIDE), n: 0 }, idx: [] });

export interface Canopy {
  trunks: Draft;
  streamers: Draft;
  wagasa: Draft;
  blossoms: LeafData[];
  petals: LeafData[];
  /** Centre and radius of every far bough. */
  farBoughs: [number[], number][];
  rngState: number;
}

export function buildCanopy(twigs: Twigs): Canopy {
  const rk = createRng(twigs.rngState);
  const trunks = draft(14000),
    streamers = draft(4000),
    wagasa = draft(3000);
  const blossoms = [...twigs.blossoms],
    petalLitter: LeafData[] = [],
    farBoughs: [number[], number][] = [];

  const tube = (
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
          return (
            0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f)
          );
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
  const flower = (o: number[], sz: number, c: number[], ao: number, np = 5) => {
    const N = normalize([rk(-0.9, 0.9), rk(-0.3, 1), rk(0.1, 1.1)]),
      A = normalize([N[1], -N[0], 0.001 + rk(-0.2, 0.2)]),
      B = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]],
      a0 = rk(0, TAU);
    for (let k = 0; k < np; k++) {
      const a = a0 + (k * TAU) / np,
        ca = Math.cos(a),
        sa = Math.sin(a);
      addLeaf(
        blossoms,
        o,
        sz,
        A.map((v, j) => v * ca + B[j] * sa + N[j] * 0.3),
        np < 5 ? 1.15 : 0.84,
        N,
        ao,
        c,
        2,
      );
    }
  };
  const PK = [linearRgb(255, 240, 243), linearRgb(251, 196, 214), linearRgb(244, 150, 182)],
    tint = (a: number, b: number) => scale3(mix3(PK[a], PK[b], rk()), rk(0.9, 1.06));
  /* Trunks beside the path and their main boughs */
  for (const [px, py, lean, sc] of [
    [1120, 232, -0.22, 1],
    [1905, 372, 0.14, 1.1],
    [250, 205, 0.2, 0.95],
  ]) {
    const [x, z] = toWorld(px, py),
      h = 1.9;
    tube(
      trunks.g,
      trunks.idx,
      [
        [x, -0.05, z],
        [x + lean * 0.25, 0.35, z + 0.02],
        [x + lean * 0.55, 0.8, z - 0.03],
        [x + lean * 1.3, 1.25, z + 0.04],
        [x + lean * 1.9, h, z],
      ],
      0.125 * sc,
      0.075 * sc,
      3,
      7,
      12,
      1,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6;
      tube(
        trunks.g,
        trunks.idx,
        [
          [x, 0.1, z],
          [x + Math.cos(a) * 0.13, 0.055, z + Math.sin(a) * 0.11],
          [x + Math.cos(a) * 0.27, 0.0, z + Math.sin(a) * 0.23],
        ],
        0.06 * sc,
        0.015,
        3,
        4,
        7,
        1,
      );
    }
  }
  /* Far boughs along the whole top edge */
  const BG = [
    [
      [0.05, 1.05, -5.2],
      [-0.7, 1.02, -4.95],
      [-1.5, 0.93, -4.8],
      [-2.3, 0.72, -4.7],
    ],
    [
      [0.1, 1.15, -5.3],
      [-0.5, 0.92, -5.6],
      [-1.3, 0.78, -5.8],
      [-2.1, 0.62, -5.9],
    ],
    [
      [0.1, 1.1, -5.2],
      [0.8, 1.05, -5.0],
      [1.5, 0.92, -4.95],
      [2.1, 0.74, -4.95],
    ],
    [
      [2.9, 1.05, -4.7],
      [2.4, 0.98, -4.5],
      [1.9, 0.9, -4.3],
      [1.5, 0.8, -4.2],
    ],
    [
      [0.2, 1.0, -5.4],
      [1.0, 0.8, -5.9],
      [1.9, 0.66, -6.2],
      [2.8, 0.5, -6.3],
    ],
    [
      [-3.2, 1.1, -5.2],
      [-2.7, 0.95, -5.0],
      [-2.0, 0.86, -4.9],
      [-1.4, 0.8, -5.1],
    ],
  ];
  for (const b of BG) {
    const at = tube(trunks.g, trunks.idx, b, 0.028, 0.006, 3, 5, 6);
    for (let i = 0; i < 34; i++) {
      const t = (i + rk()) / 34,
        p = at(t),
        R_ = mix(0.1, 0.19, Math.sin(t * 3.1)),
        n = (9 + rk(0, 5)) | 0;
      farBoughs.push([p, R_]);
      for (let f = 0; f < n; f++) {
        const o = [p[0] + rk(-1, 1) * R_ * 1.15, p[1] + rk(-0.95, 0.55) * R_, p[2] + rk(-1, 1) * R_ * 0.8];
        if (!onScreen(o, 40)) continue;
        flower(o, rk(0.034, 0.046), tint(0, rk() < 0.6 ? 1 : 0), rk(0.62, 1), 3);
      }
    }
  }
  /* Weeping branches (shidare), in a deeper pink */
  for (const [px, len, D] of [
    [40, 300, 2.6],
    [165, 215, 3.1],
    [300, 330, 2.8],
    [415, 190, 3.3],
    [530, 255, 2.7],
    [640, 150, 3.4],
    [770, 115, 3.0],
    [930, 170, 3.5],
    [1035, 120, 2.9],
    [1165, 210, 3.3],
    [1265, 300, 2.7],
    [1385, 215, 3.2],
    [1500, 345, 2.6],
    [1610, 240, 3.2],
    [1730, 330, 2.8],
    [1850, 230, 3.3],
    [1965, 300, 2.7],
  ]) {
    const P = [0, 0.35, 0.7, 1].map((t) =>
        atD(px + Math.sin(px) * 26 * t * t + rk(-7, 7), -60 + (len + 60) * t, D - 0.05 * t),
      ),
      at = tube(streamers.g, streamers.idx, P, 0.0055, 0.0016, 3, 5, 5),
      n = (len / 8) | 0;
    for (let i = 0; i < n; i++) {
      const t = 0.12 + ((i + rk()) / n) * 0.9,
        p = at(Math.min(1, t)),
        m = t > 0.92 ? 3 : rk() < 0.6 ? 2 : 1;
      for (let f = 0; f < m; f++)
        flower(
          [p[0] + rk(-0.022, 0.022), p[1] + rk(-0.02, 0.02), p[2] + rk(-0.022, 0.022)],
          rk(0.019, 0.026),
          tint(1, 2),
          rk(0.85, 1),
        );
    }
  }
  /* Petals caught on the shrubs, and pink azaleas */
  const sf = (x: number, z: number) => ground(x, z) + mound(x, z);
  for (let i = 0, t = 0; i < 3600 && t < 60000; t++) {
    const x = rk(-4.8, 4.8),
      z = rk(-7.2, -1.4),
      d = -shoreDist(x, z);
    if (d < 0.02 || mound(x, z) < 0.06 || onDeck(x, z) || valueNoise(x * 2 + 9, z * 2) + rk(-0.25, 0.25) < 0.42)
      continue;
    const y = sf(x, z) + rk(0.012, 0.045);
    if (!onScreen([x, y, z], 20)) continue;
    i++;
    const a = rk(0, TAU);
    addLeaf(
      petalLitter,
      [x, y, z],
      rk(0.024, 0.034),
      [Math.cos(a), rk(-0.35, 0.35), Math.sin(a)],
      0.9,
      [rk(-0.5, 0.5), 1, rk(-0.3, 0.6)],
      1,
      scale3(mix3(PK[1], PK[2], rk() * 0.7), 0.95),
      2,
    );
  }
  for (let i = 0, t = 0; i < 150 && t < 9000; t++) {
    const x = rk(-4.6, 4.6),
      z = rk(-6.1, -1.5),
      d = -shoreDist(x, z);
    if (d < 0.03 || d > 0.8 || mound(x, z) < 0.1 || onDeck(x, z) || valueNoise(x * 1.4 + 3, z * 1.4 + 5) < 0.45)
      continue;
    const y = sf(x, z) + 0.045;
    if (!onScreen([x, y, z], 0)) continue;
    i++;
    const c = scale3(mix3(linearRgb(238, 92, 146), linearRgb(250, 150, 186), rk()), 1.05),
      tx = rk(-0.4, 0.4),
      tz = rk(0.1, 0.7),
      q = rk(0, TAU),
      z5 = rk(0.026, 0.036);
    for (let k = 0; k < 5; k++) {
      const a = q + (k * TAU) / 5;
      addLeaf(
        petalLitter,
        [x, y, z],
        z5,
        [Math.cos(a), -Math.cos(a) * tx - Math.sin(a) * tz + 0.15, Math.sin(a)],
        0.95,
        [tx, 1, tz],
        1,
        c,
        2,
      );
    }
  }
  /* Red umbrella */
  {
    const q = deckPoint(0.835, 0.42),
      tl = [-0.16, 1, 0.1],
      U = normalize(tl),
      X = normalize([U[1], -U[0], 0]),
      Z = [U[1] * X[2] - U[2] * X[1], U[2] * X[0] - U[0] * X[2], U[0] * X[1] - U[1] * X[0]],
      at = (r_: number, h: number, a: number) =>
        [0, 1, 2].map((j) => q[j] + U[j] * h + (X[j] * Math.cos(a) + Z[j] * Math.sin(a)) * r_),
      s = wagasa.g.n,
      A = 10,
      B = 56,
      Rm = 0.33,
      Ht = 0.66;
    for (let i = 0; i <= A; i++)
      for (let k = 0; k <= B; k++) {
        const u = i / A,
          a = (k / B) * TAU,
          sc = 1 - (0.018 * u * (1 - Math.cos(k * Math.PI))) / 2,
          p = at(Rm * u * sc, Ht - 0.135 * u ** 1.35, a),
          n = [0, 1, 2].map((j) => U[j] + (X[j] * Math.cos(a) + Z[j] * Math.sin(a)) * (0.25 + 0.35 * u));
        vert(wagasa.g, ...p, ...n, u, k / B, 3.3, 0, 0, 0);
      }
    for (let i = 0; i < A; i++)
      for (let k = 0; k < B; k++) {
        const o = s + i * (B + 1) + k,
          p = o + B + 1;
        wagasa.idx.push(o, p, o + 1, o + 1, p, p + 1);
      }
    tube(wagasa.g, wagasa.idx, [at(0, 0, 0), at(0, Ht * 0.5, 0), at(0, Ht + 0.045, 0)], 0.0095, 0.0095, 3, 4, 8);
  }

  const shuffled = shuffleByTwig(blossoms, rk);
  return { trunks, streamers, wagasa, blossoms: shuffled, petals: petalLitter, farBoughs, rngState: rk.state };
}

export const meshFrom = (d: Draft) =>
  staticMesh(0, (g, idx) => {
    g.d = d.g.d;
    g.n = d.g.n;
    idx.push(...d.idx);
  });
