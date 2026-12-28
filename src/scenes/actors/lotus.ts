/** Lily pads, lotus flowers and floating food. */
import { pond } from '@/domain/fish';
import { PADS } from '@/domain/pond';
import { lotusOn } from '@/domain/settings';
import { world } from '@/domain/world';
import { gl } from '@/engine/gpu';
import { changed, mesh, setIdx, upload, vert } from '@/engine/mesh';
import { TAU } from '@/shared/math';
import { toWorld } from '@/shared/projection';

export const lotusMesh = mesh(9000);

let topIdx: number[] = [];

let topNeed = true;

export function buildLotus() {
  const b = lotusMesh;
  b.n = 0;
  topNeed = changed('top', lotusOn() + '|' + pond.pellets.length);
  if (topNeed) topIdx = [];
  if (lotusOn())
    PADS.forEach(([px, py, r, fl], i) => {
      let [x, z] = toWorld(px, py);
      const t = world.time * 0.35 + i * 2.1;
      x += Math.sin(t) * 0.012;
      z += Math.cos(t * 0.8) * 0.009;
      const rot = i * 2.4 + Math.sin(t * 0.6) * 0.07,
        NR = 7,
        NA = 48,
        s = b.n;
      for (let j = 0; j <= NR; j++)
        for (let k = 0; k <= NA; k++) {
          const rr = j / NR,
            a = 0.13 + (k / NA) * (TAU - 0.26),
            wob = 1 + 0.025 * Math.sin(a * 5 + i) + 0.018 * Math.sin(a * 11 + i * 3),
            R0 = r * rr * wob,
            lift = 0.004 + rr ** 5 * 0.014 * (1 + 0.6 * Math.sin(a * 3 + i)) + Math.sin(a * 11) * 0.0016 * rr,
            ca = Math.cos(a + rot),
            sa = Math.sin(a + rot),
            cr = -0.35 * rr ** 4;
          vert(b, x + ca * R0, lift, z + sa * R0, ca * cr, 1, sa * cr, rr, a, 0, 0, 0, i * 0.37 + 0.1);
        }
      for (let j = 0; j < NR; j++)
        for (let k = 0; k < NA; k++) {
          const o = s + j * (NA + 1) + k,
            p = o + NA + 1;
          topNeed && topIdx.push(o, p, o + 1, o + 1, p, p + 1);
        }
      if (fl) {
        const big = fl === 1 ? 1 : 0.8,
          cx = x + r * 0.35,
          cz = z - r * 0.2;
        [
          [9, 0.105, 0.22],
          [8, 0.098, 0.55],
          [7, 0.085, 0.88],
          [5, 0.064, 1.15],
        ].forEach(([n, len, el], q) => {
          for (let p = 0; p < n; p++) {
            const a = (p / n) * TAU + q * 0.37 + i,
              ss = b.n,
              U = 7,
              V = 5,
              ln = len * big;
            for (let j = 0; j <= U; j++)
              for (let k = 0; k <= V; k++) {
                const u = j / U,
                  v = (k / V) * 2 - 1,
                  w = 0.3 * ln * Math.sin(Math.min(1, u * 1.02) ** 0.75 * Math.PI) ** 0.8 * v,
                  e = el + u * 0.35 - (1 - u) * 0.25,
                  rd = Math.cos(e) * u * ln + 0.008,
                  h = Math.sin(e) * u * ln + 0.018 + v * v * 0.012 * big,
                  ca = Math.cos(a),
                  sa = Math.sin(a);
                vert(
                  b,
                  cx + ca * rd - sa * w,
                  h,
                  cz + sa * rd + ca * w,
                  -ca * Math.sin(e) - -sa * v * 0.45,
                  Math.cos(e),
                  -sa * Math.sin(e) - ca * v * 0.45,
                  u,
                  v,
                  0,
                  0,
                  1,
                  0,
                );
              }
            for (let j = 0; j < U; j++)
              for (let k = 0; k < V; k++) {
                const o = ss + j * (V + 1) + k,
                  p2 = o + V + 1;
                topNeed && topIdx.push(o, p2, o + 1, o + 1, p2, p2 + 1);
              }
          }
        });
        const ss = b.n;
        for (let j = 0; j <= 4; j++)
          for (let k = 0; k <= 10; k++) {
            const e = (j / 4) * 1.5,
              a = (k / 10) * TAU;
            vert(
              b,
              cx + Math.cos(a) * Math.cos(e) * 0.02 * big,
              0.035 + Math.sin(e) * 0.022 * big,
              cz + Math.sin(a) * Math.cos(e) * 0.02 * big,
              Math.cos(a) * Math.cos(e),
              Math.sin(e),
              Math.sin(a) * Math.cos(e),
              k / 10,
              j / 4,
              0,
              0,
              2,
              0,
            );
          }
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 10; k++) {
            const o = ss + j * 11 + k,
              p = o + 11;
            topNeed && topIdx.push(o, p, o + 1, o + 1, p, p + 1);
          }
      }
    });
  for (const p of pond.pellets) {
    const ss = b.n,
      q = 0.0095 * Math.min(1, p.t * 2);
    for (let j = 0; j <= 3; j++)
      for (let k = 0; k <= 7; k++) {
        const e = (j / 3) * 1.5,
          a = (k / 7) * TAU;
        vert(
          b,
          p.x + Math.cos(a) * Math.cos(e) * q,
          Math.sin(e) * q * 0.8 + p.h,
          p.z + Math.sin(a) * Math.cos(e) * q,
          Math.cos(a) * Math.cos(e),
          Math.sin(e),
          Math.sin(a) * Math.cos(e),
          0,
          0,
          0,
          0,
          3,
          0,
        );
      }
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 7; k++) {
        const o = ss + j * 8 + k,
          p2 = o + 8;
        topNeed && topIdx.push(o, p2, o + 1, o + 1, p2, p2 + 1);
      }
  }
  gl.bindVertexArray(null);
  upload(b);
  if (topNeed) setIdx(b, topIdx);
}
