/**
 * The garden every season shares: earth, gravel path, bridge, rocks, shrubs, ferns, grass and the bare branches in
 * front. Built once at start from fixed seeds.
 */
import { flowers, hangers } from '@/domain/anchors';
import { DECK_Y, SHISHI, TORO, deckPoint, onDeck, shoreDist } from '@/domain/pond';
import { ground, mound, pathW } from '@/domain/terrain';
import { type LeafBatch, type LeafData, type Mesh, leafBatch, staticMesh, vert } from '@/engine/mesh';
import { addLeaf } from '@/scenes/builders';
import { createRng } from '@/scenes/random';
import { TAU, clamp, linearRgb, mix, mix3, normalize, scale3, smoothstep, valueNoise } from '@/shared/math';
import { atD, onScreen, toWorld } from '@/shared/projection';

export interface Ground {
  mesh: Mesh;
  shrubs: LeafBatch;
  /** Shrubs standing where the stone lantern and bamboo go; drawn only when both are off. */
  decorShrubs: LeafBatch;
  grass: LeafBatch;
  /** What the seasons hang on the front branches. */
  twigs: Twigs;
}
export interface Twigs {
  broadLeaves: LeafData[];
  blossoms: LeafData[];
  clusters: number[][][];
  rngState: number;
}

let built: Ground | null = null;
export const gardenBase = () => (built ??= buildGround());

function buildGround(): Ground {
  const rs = createRng(11),
    rk = createRng(77);
  const shrubs: LeafData[] = [],
    broadLeaves: LeafData[] = [],
    grass: LeafData[] = [],
    blossoms: LeafData[] = [],
    clusters: number[][][] = [],
    decorShrubs: LeafData[] = [];
  hangers.length = flowers.length = 0;
  const mesh = staticMesh(60000, (solid, groundIdx) => {
    function addGrid(nu: number, nv: number, fn: (u: number, v: number) => void) {
      const s = solid.n;
      for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) fn(i / nu, k / nv);
      for (let i = 0; i < nu; i++)
        for (let k = 0; k < nv; k++) {
          const o = s + i * (nv + 1) + k,
            p = o + nv + 1;
          groundIdx.push(o, p, o + 1, o + 1, p, p + 1);
        }
    }
    function addQuad(
      a: number[],
      b: number[],
      c: number[],
      d: number[],
      n: number[],
      m: number,
      rnd: number,
      uv: number[][],
    ) {
      const s = solid.n;
      [a, b, c, d].forEach((p, i) => vert(solid, ...p, ...n, uv[i][0], uv[i][1], m, rnd, 0, 0));
      groundIdx.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }

    const hs = (x: number, z: number) => ground(x, z) + mound(x, z) * 0.8;
    addGrid(170, 120, (u, v) => {
      const x = mix(-5.2, 5.2, u),
        z = mix(-8.9, -1.2, v),
        e = 0.05,
        h = hs(x, z);
      const nx = hs(x - e, z) - hs(x + e, z),
        nz = hs(x, z - e) - hs(x, z + e),
        l = Math.hypot(nx, 2 * e, nz);
      vert(solid, x, h, z, nx / l, (2 * e) / l, nz / l, pathW(x, z), mound(x, z) > 0.02 ? 0.5 : 0.85, 0, 0, 0, 0);
    });
    addQuad([-9, -0.1, -8.8], [9, -0.1, -8.8], [9, 4, -8.8], [-9, 4, -8.8], [0, 0, 1], 4, 0, [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    /* Wooden bridge */
    const NP = 11;
    for (let i = 0; i < NP; i++) {
      const g = 0.004,
        u0 = i / NP + g,
        u1 = (i + 1) / NP - g,
        rn = rs(),
        dy = rs(-0.004, 0.004),
        P = (u: number, v: number, y: number) => {
          const p = deckPoint(u, v);
          return [p[0], p[1] + dy + y, p[2]];
        },
        ov = rs(-0.006, 0.012);
      const a = P(u0, -ov, 0),
        b = P(u1, -ov, 0),
        c = P(u1, 1 + ov, 0),
        d = P(u0, 1 + ov, 0),
        lo = (p: number[]) => [p[0], p[1] - 0.028, p[2]];
      const t = [
        [u0 * 1.6, 0],
        [u1 * 1.6, 0],
        [u1 * 1.6, 0.55],
        [u0 * 1.6, 0.55],
      ];
      addQuad(a, b, c, d, [rs(-0.02, 0.02), 1, 0], 1, rn, t);
      addQuad(d, c, lo(c), lo(d), [0, 0.1, 1], 1, rn, t);
      addQuad(a, d, lo(d), lo(a), [-1, 0.1, 0], 1, rn, t);
      addQuad(b, c, lo(c), lo(b), [1, 0.1, 0], 1, rn, t);
    }
    {
      const f = (u: number, v: number, y: number) => {
          const p = deckPoint(u, v);
          return [p[0], y, p[2]];
        },
        t = [
          [0, 0],
          [1.6, 0],
          [1.6, 0.1],
          [0, 0.1],
        ];
      addQuad(
        f(0.008, 0.975, DECK_Y - 0.03),
        f(1, 0.975, DECK_Y - 0.03),
        f(1, 0.975, 0.004),
        f(0.008, 0.975, 0.004),
        [0, 0.1, 1],
        1,
        0.35,
        t,
      );
      addQuad(
        f(0.008, 0.02, DECK_Y - 0.03),
        f(0.008, 0.975, DECK_Y - 0.03),
        f(0.008, 0.975, 0.004),
        f(0.008, 0.02, 0.004),
        [-1, 0.1, 0],
        1,
        0.2,
        t,
      );
      addQuad(
        f(0, 0.02, DECK_Y - 0.035),
        f(1, 0.02, DECK_Y - 0.035),
        f(1, 0.975, DECK_Y - 0.035),
        f(0, 0.975, DECK_Y - 0.035),
        [0, -1, 0],
        1,
        0.1,
        t,
      );
    }
    /* Rocks */
    const rock = (x: number, y: number, z: number, a: number, b: number, c: number) => {
      const sd = rs(0, 50);
      const f = (th: number, ph: number) => {
        const dx = Math.sin(th) * Math.cos(ph),
          dy = Math.cos(th),
          dz = Math.sin(th) * Math.sin(ph);
        const n = valueNoise(dx * 1.6 + sd, dy * 1.6 + dz * 1.3 + sd),
          k = 0.8 + 0.34 * n + 0.09 * valueNoise(dx * 4 + sd, dz * 4 + dy * 3);
        return [x + dx * a * k, y + dy * b * k, z + dz * c * k];
      };
      const A = 14,
        B = 20;
      addGrid(A, B, (u, v) => {
        const th = u * Math.PI * 0.8 + 0.001,
          ph = v * TAU,
          p = f(th, ph),
          q = f(th + 0.06, ph),
          w = f(th, ph + 0.06);
        const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
          e2 = [w[0] - p[0], w[1] - p[1], w[2] - p[2]];
        let n = [e2[1] * e1[2] - e2[2] * e1[1], e2[2] * e1[0] - e2[0] * e1[2], e2[0] * e1[1] - e2[1] * e1[0]],
          l = Math.hypot(...n) || 1;
        if (n[0] * (p[0] - x) + n[1] * (p[1] - y) + n[2] * (p[2] - z) < 0) l = -l;
        if (u < 0.01) ((n = [0, 1, 0]), (l = 1));
        vert(solid, ...p, n[0] / l, n[1] / l, n[2] / l, u, v, 2, sd / 50, 0, 0);
      });
    };
    const RK = [
      [1995, 590, 0.27, 0.19, 0.2],
      [1990, 668, 0.24, 0.19, 0.17],
      [2040, 735, 0.19, 0.14, 0.14],
      [1905, 652, 0.13, 0.09, 0.1],
      [1010, 205, 0.24, 0.2, 0.18],
      [172, 470, 0.1, 0.07, 0.08],
    ];
    for (const [px, py, a, b, c] of RK) {
      const [x, z] = toWorld(px, py);
      rock(x, 0.1, z, a, b, c);
    }
    for (let i = 0; i < 46; i++) {
      rock(rs(0.9, 5.4), 0.06 + rs(0, 0.42), -7.75 - rs(0, 0.45), rs(0.13, 0.25), rs(0.09, 0.17), rs(0.12, 0.2));
    }
    /* Ground cover */
    const surf = (x: number, z: number) => ground(x, z) + mound(x, z);
    const G1 = linearRgb(74, 118, 58),
      G2 = linearRgb(52, 94, 56),
      G3 = linearRgb(132, 150, 62),
      G4 = linearRgb(168, 176, 84);
    const nearRock = (x: number, z: number) =>
      RK.some(([px, py, a, , c]) => {
        const [q, w] = toWorld(px, py);
        return ((x - q) / (a * 0.95)) ** 2 + ((z - w) / (c * 1.1)) ** 2 < 1 && z > w - 0.05;
      });
    let tries = 0;
    while (shrubs.length < 26000 && tries++ < 420000) {
      const x = rs(-5, 5),
        z = rs(-7.4, -1.35),
        d = -shoreDist(x, z),
        m = mound(x, z);
      if (d > 0.3 && shrubs.length > 9000 && rs() < 0.55) continue;
      if (d < -0.07 || (m < 0.03 && d > 0.1) || (onDeck(x, z) && d < 0.02) || (nearRock(x, z) && rs() < 0.93)) continue;
      if (d < 0 && rs() < 0.45) continue;
      const lift = rs() ** 1.6,
        edge = smoothstep(0.16, -0.05, d);
      let y = d < 0.02 ? rs(0.012, 0.2) : surf(x, z) - lift * (d < 0.22 ? 0.26 : 0.1) + rs(-0.01, 0.035);
      if (edge > 0) y = Math.max(0.012, y - edge * rs(0, 0.12));
      if (!onScreen([x, y, z])) continue;
      const e = 0.06;
      const gx = surf(x - e, z) - surf(x + e, z),
        gz = surf(x, z - e) - surf(x, z + e);
      const N = [gx * 4 + rs(-0.75, 0.75), 1, gz * 4 + rs(-0.75, 0.75) + 0.25];
      const a = rs(0, TAU);
      const A = [Math.cos(a) + gx * 3, rs(-0.7, 0.25) - edge * 0.5, Math.sin(a) + gz * 3 + 0.15];
      const sunny = x < -1.75 && z > -4.1 ? 1 : 0,
        far = z < -6.6 ? 0.8 : 0,
        v = valueNoise(x * 1.7 + 30, z * 1.7);
      let c = mix3(G2, G1, clamp(v * 1.4 - 0.2 + rs(-0.25, 0.25), 0, 1));
      c = mix3(c, G3, clamp(sunny * rs(0.4, 1) + far * rs(0.3, 1) + (rs() < 0.1 ? 0.6 : 0), 0, 1));
      if (rs() < 0.035) c = G4;
      c = scale3(c, rs(0.75, 1.25));
      addLeaf(
        shrubs,
        [x, y, z],
        rs(0.034, 0.066) * (sunny ? 0.95 : 1),
        A,
        rs(0.52, 0.7),
        N,
        clamp(1 - lift * (d < 0.22 ? 0.5 : 0.75) - edge * 0.25, 0.22, 1),
        c,
        0,
      );
    }
    /* Purple flowers */
    for (let i = 0, t = 0; i < 46 && t < 4000; t++) {
      const x = rs(-4.5, 4.5),
        z = rs(-6, -1.5),
        d = -shoreDist(x, z);
      if (d < 0.03 || d > 0.85 || mound(x, z) < 0.1 || nearRock(x, z) || onDeck(x, z)) continue;
      const y = surf(x, z) + 0.045;
      if (!onScreen([x, y, z], 0)) continue;
      i++;
      flowers.push([x, y, z]);
      const tx = rs(-0.4, 0.4),
        tz = rs(0.1, 0.7),
        c = mix3(linearRgb(196, 104, 206), linearRgb(222, 150, 232), rs()),
        q = rs(0, TAU),
        s = rs(0.024, 0.032);
      for (let k = 0; k < 5; k++) {
        const a = q + (k * TAU) / 5;
        addLeaf(
          shrubs,
          [x, y, z],
          s,
          [Math.cos(a), -Math.cos(a) * tx - Math.sin(a) * tz + 0.15, Math.sin(a)],
          0.95,
          [tx, 1, tz],
          1,
          scale3(c, 1.1),
          2,
        );
      }
      addLeaf(shrubs, [x, y + 0.004, z], 0.007, [1, 0, 0], 1, [tx, 1, tz], 1, [0.8, 0.7, 0.2], 2);
    }
    /* Ferns */
    for (let i = 0; i < 30; i++) {
      const x = rs(-4.6, 0.35),
        z = rs(-7.7, -5.25),
        y0 = ground(x, z) + 0.08;
      const nf = (9 + rs() * 4) | 0,
        q = rs(0, TAU);
      for (let f = 0; f < nf; f++) {
        const a = q + (f / nf) * TAU + rs(-0.2, 0.2),
          len = rs(0.55, 0.95),
          up = rs(0.75, 1.25),
          n = 24;
        const base = mix3(linearRgb(48, 92, 42), linearRgb(92, 134, 62), rs() * 0.8);
        const pt = (t: number) => {
          const r = len * t * (0.55 + 0.35 * t);
          return [x + Math.cos(a) * r, y0 + len * up * (t * 1.05 - t * t * 0.78), z + Math.sin(a) * r];
        };
        for (let k = 2; k < n; k++) {
          const t = k / n,
            p = pt(t),
            p2 = pt(t + 0.02),
            T = [p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]],
            l = Math.hypot(...T),
            lf = 0.15 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) ** 0.8 * (1.05 - t * 0.55);
          if (!onScreen(p)) continue;
          for (const s of [1, -1])
            addLeaf(
              shrubs,
              p,
              lf,
              [-Math.sin(a) * s + (T[0] / l) * 0.45, -0.12 + (T[1] / l) * 0.3, Math.cos(a) * s + (T[2] / l) * 0.45],
              0.21,
              [((-T[0] / l) * T[1]) / l, 1, ((-T[2] / l) * T[1]) / l],
              clamp(0.35 + t * 0.7, 0, 1),
              scale3(base, rs(0.85, 1.15)),
              2.9,
            );
        }
      }
    }
    /* Tufts of grass */
    const tuft = (x: number, z: number, n: number, h: number) => {
      const y = Math.max(0, ground(x, z)) + mound(x, z) * 0.55;
      for (let i = 0; i < n; i++) {
        const a = rs(0, TAU),
          o = rs(0, 0.035),
          c = mix3(linearRgb(70, 112, 40), linearRgb(158, 172, 78), rs() * rs());
        addLeaf(
          grass,
          [x + Math.cos(a) * o, y, z + Math.sin(a) * o],
          h * rs(0.6, 1.15),
          [Math.cos(a) * rs(0.15, 0.62), 1, Math.sin(a) * rs(0.15, 0.62)],
          rs(0.03, 0.045),
          [Math.cos(a), 0.35, Math.sin(a)],
          rs(0.55, 1),
          c,
          3,
        );
      }
    };
    for (let i = 0, t = 0; i < 62 && t < 5000; t++) {
      const x = rs(-4, 4),
        z = rs(-6.9, -1.5),
        d = -shoreDist(x, z),
        pw = pathW(x, z);
      const shore = d > -0.02 && d < 0.07 && !onDeck(x, z),
        pe = pw > 0.15 && pw < 0.7;
      if (!(shore || pe) || !onScreen([x, 0.1, z])) continue;
      if (x < -1.6 && rs() < 0.5 && shore) continue;
      i++;
      if (shore && z < -3.9 && rs() < 0.65) continue;
      tuft(x, z, shore ? 22 : 14, shore ? (z < -3.6 ? rs(0.12, 0.2) : rs(0.2, 0.34)) : rs(0.1, 0.2));
    }
    for (const [px, py] of [
      [1925, 1120],
      [1960, 1010],
      [150, 690],
      [1815, 655],
      [30, 800],
    ])
      tuft(...toWorld(px, py), 34, 0.34);
    /* Branches and large leaves in front */
    const BR = [
      [
        [-40, 240],
        [120, 205],
        [260, 245],
        [390, 300],
        [500, 350],
        [585, 395],
      ],
      [
        [-40, 130],
        [130, 100],
        [290, 70],
        [430, 75],
        [560, 100],
      ],
      [
        [40, -40],
        [190, 20],
        [340, 30],
        [480, 60],
      ],
      [
        [-40, 215],
        [40, 240],
        [120, 300],
        [185, 335],
      ],
      [
        [200, 215],
        [290, 170],
        [400, 175],
        [520, 190],
      ],
      [
        [-40, 30],
        [60, 40],
        [150, 60],
      ],
      [
        [1760, -40],
        [1640, 70],
        [1530, 150],
        [1430, 240],
        [1370, 320],
        [1310, 400],
      ],
      [
        [1470, 200],
        [1470, 300],
        [1500, 390],
        [1535, 490],
      ],
      [
        [1600, 95],
        [1660, 190],
        [1700, 290],
        [1690, 350],
      ],
      [
        [1190, -40],
        [1225, 40],
        [1240, 130],
      ],
      [
        [1500, -40],
        [1420, 40],
        [1340, 100],
        [1300, 190],
        [1280, 290],
      ],
      [
        [1530, 150],
        [1580, 240],
        [1610, 330],
      ],
      [
        [1100, -40],
        [1115, 30],
      ],
      [
        [880, -40],
        [950, 10],
        [1030, 30],
      ],
      [
        [700, -40],
        [735, 30],
      ],
    ];
    BR.forEach((br, bi) => {
      const D = 2.15 + rs(0, 0.55),
        pts = br.map(([x, y], i) => atD(x, y, D + Math.sin(i * 1.3 + bi) * 0.09));
      const N = pts.length - 1,
        at = (t: number) => {
          const q = clamp(t, 0, 0.9999) * N,
            i = q | 0,
            f = q - i;
          return pts[i].map((v, j) => mix(v, pts[i + 1][j], f));
        };
      const R0 = br.length > 4 ? 0.0085 : 0.0055;
      addGrid(N * 5, 6, (u, v) => {
        const p = at(u),
          q = at(Math.min(1, u + 0.02)),
          p0 = at(Math.max(0, u - 0.02)),
          d = [q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]],
          l = Math.hypot(...d),
          n1 = [-d[1] / l, d[0] / l, 0],
          n2 = [0, -d[2] / l, d[1] / l],
          a = v * TAU,
          r = R0 * (1 - 0.75 * u);
        const nn = n1.map((w, j) => w * Math.cos(a) + n2[j] * Math.sin(a));
        vert(solid, ...p.map((w, j) => w + nn[j] * r), ...nn, u, v, 3, 0, 0, 0);
      });
      const LL = br.reduce((s, p, i, a) => (i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0),
        nc = (LL / 9.5) | 0;
      for (let i = 0; i < nc; i++) {
        const p = at((i + rk()) / nc),
          q = [p[0] + rk(-0.05, 0.05), p[1] - rk(-0.02, 0.065), p[2] + rk(-0.05, 0.05)],
          nf = (3 + rk(0, 3)) | 0;
        clusters.push([q, p]);
        for (let f = 0; f < nf; f++) {
          const o = [q[0] + rk(-0.032, 0.032), q[1] + rk(-0.032, 0.032), q[2] + rk(-0.03, 0.03)],
            Nn = normalize([rk(-0.9, 0.9), rk(-0.45, 0.9), rk(0.15, 1.1)]),
            A0 = normalize([Nn[1], -Nn[0], 0.001 + rk(-0.2, 0.2)]),
            B0 = [Nn[1] * A0[2] - Nn[2] * A0[1], Nn[2] * A0[0] - Nn[0] * A0[2], Nn[0] * A0[1] - Nn[1] * A0[0]],
            a0 = rk(0, TAU),
            sz = rk(0.021, 0.028),
            c = scale3(mix3(linearRgb(255, 240, 243), linearRgb(250, 186, 207), rk() ** 1.5), rk(0.88, 1.06)),
            ao = rk(0.8, 1);
          for (let k = 0; k < 5; k++) {
            const a = a0 + (k * TAU) / 5,
              ca = Math.cos(a),
              sa = Math.sin(a);
            addLeaf(
              blossoms,
              o,
              sz,
              A0.map((v, j) => v * ca + B0[j] * sa + Nn[j] * 0.3),
              0.84,
              Nn,
              ao,
              c,
              2,
            );
          }
          addLeaf(
            blossoms,
            o.map((v, j) => v + Nn[j] * 0.004),
            0.0058,
            A0,
            1,
            Nn,
            1,
            linearRgb(206, 92, 110),
            2,
          );
        }
        if (rk() < 0.22)
          addLeaf(
            blossoms,
            q,
            rk(0.045, 0.07),
            [rk(-1, 1), -rk(0.2, 1), rk(-0.4, 0.6)],
            0.42,
            [rk(-0.5, 0.5), 0.4, 1],
            0.9,
            mix3(linearRgb(128, 86, 58), linearRgb(126, 140, 62), rk()),
            0,
          );
      }
      const brown = bi === 13,
        L = [...br].reduce((s, p, i, a) => (i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0),
        cnt = Math.max(3, (L / (brown ? 26 : 33)) | 0);
      for (let i = 0; i < cnt; i++) {
        const t = (i + 0.6) / cnt,
          p = at(t),
          s = i % 2 ? 1 : -1,
          q = rs();
        const A = [s * rs(0.15, 0.95), -rs(0.35, 1.1), rs(-0.45, 0.45)],
          Nn = [rs(-0.75, 0.75), rs(0.1, 1), rs(0.25, 1.1)];
        let c = mix3(linearRgb(150, 172, 46), linearRgb(196, 206, 84), q);
        if (q < 0.22) c = linearRgb(118, 146, 92);
        if (rs() < 0.13) c = linearRgb(196, 150, 44);
        if (brown || rs() < 0.07) c = mix3(linearRgb(150, 98, 44), linearRgb(182, 128, 66), rs());
        const sz = rs(0.125, 0.185) * (brown ? 1.15 : 1) * (bi < 6 ? 0.88 : 1.02);
        addLeaf(
          broadLeaves,
          [p[0], p[1] - 0.004, p[2]],
          sz,
          A,
          rs(0.72, 0.9),
          Nn,
          rs(0.75, 1),
          scale3(c, rs(0.8, 1.1)),
          1,
        );
        hangers.push([p[0] + A[0] * sz * 0.5, p[1] - sz * 0.6, p[2]]);
      }
    });
  });
  const keep: LeafData[] = [];
  for (const l of shrubs) {
    const a =
        (Math.hypot(l[0] - TORO[0], l[2] - TORO[1] + 0.02) < 0.215 && l[1] < 0.42) ||
        (Math.abs(l[0] - TORO[0]) < 0.2 && l[2] > TORO[1] - 0.06),
      b =
        (Math.abs(l[0] - SHISHI[0] + 0.02) < 0.1 && l[2] > SHISHI[1] - 0.26) ||
        (Math.abs(l[0] - SHISHI[0] + 0.24) < 0.14 && l[2] > SHISHI[1] - 0.07);
    (l[15] !== 2 && l[2] > -5 && (a || b) ? decorShrubs : keep).push(l);
  }
  shrubs.length = 0;
  for (const l of keep) shrubs.push(l);
  for (let i = shrubs.length - 1; i > 0; i--) {
    const j = (rs() * (i + 1)) | 0;
    [shrubs[i], shrubs[j]] = [shrubs[j], shrubs[i]];
  }
  return {
    mesh,
    shrubs: leafBatch(4, 2, shrubs.length, shrubs),
    decorShrubs: leafBatch(4, 2, decorShrubs.length, decorShrubs),
    grass: leafBatch(6, 2, grass.length, grass),
    twigs: { broadLeaves, blossoms, clusters, rngState: rk.state },
  };
}
