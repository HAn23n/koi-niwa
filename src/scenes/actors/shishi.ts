/** The bamboo tube of the shishi-odoshi and its running water. */
import { SHISHI } from '@/domain/pond';
import { shishi } from '@/domain/shishi';
import { world } from '@/domain/world';
import { STRIDE, mesh, setIdx, upload, vert } from '@/engine/mesh';
import { TAU, mix, normalize } from '@/shared/math';

export const shishiMesh = mesh(1400);

function shiTube(
  I: number[] | null,
  P: number[][],
  r0: number,
  r1: number,
  mat: number,
  nodes: number,
  sd = 9,
  cap = true,
) {
  const M = shishiMesh,
    s = M.n,
    n = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(n, i + 1)],
      D = normalize([b[0] - a[0], b[1] - a[1] + 1e-5, b[2] - a[2]]),
      X = normalize(Math.abs(D[1]) > 0.95 ? [1, 0, 0] : [-D[2], 0, D[0]]),
      Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]],
      rr = mix(r0, r1, i / n);
    for (let k = 0; k <= sd; k++) {
      const q = (k / sd) * TAU,
        N = X.map((v, j) => v * Math.cos(q) + Y[j] * Math.sin(q));
      vert(M, ...P[i].map((v, j) => v + N[j] * rr), ...N, i / n, k / sd, mat, nodes, 0, 0);
    }
  }
  if (I)
    for (let i = 0; i < n; i++)
      for (let k = 0; k < sd; k++) {
        const o = s + i * (sd + 1) + k,
          p = o + sd + 1;
        I.push(o, p, o + 1, o + 1, p, p + 1);
      }
  if (cap)
    for (const e of [0, n]) {
      const c = P[e],
        q = P[e ? n - 1 : 1],
        D = normalize([c[0] - q[0], c[1] - q[1], c[2] - q[2]]),
        o = M.n;
      vert(M, ...c, ...D, 0.5, mat > 3.5 ? 0 : 2, mat, 1, 0, 0);
      for (let k = 0; k <= sd; k++) {
        const b = (s + e * (sd + 1) + k) * STRIDE;
        vert(M, M.d[b], M.d[b + 1], M.d[b + 2], ...D, 0.5, mat > 3.5 ? 0 : 2, mat, 1, 0, 0);
      }
      if (I) for (let k = 0; k < sd; k++) I.push(o, o + 1 + k, o + 2 + k);
    }
}

let shiI: number[] | null = null;

export function buildShi() {
  const M = shishiMesh,
    [x, z] = SHISHI,
    I = shiI ? null : [];
  M.n = 0;
  const y0 = 0.215,
    c = Math.cos(shishi.a),
    n = Math.sin(shishi.a),
    at = (q: number) => [x, y0 + n * q, z + c * q];
  shiTube(
    I,
    [
      [x - 0.052, -0.05, z],
      [x - 0.052, 0.12, z],
      [x - 0.052, 0.262, z],
    ],
    0.013,
    0.012,
    3.1,
    2,
    8,
  );
  shiTube(
    I,
    [
      [x + 0.052, -0.05, z],
      [x + 0.052, 0.12, z],
      [x + 0.052, 0.262, z],
    ],
    0.013,
    0.012,
    3.1,
    2,
    8,
  );
  shiTube(
    I,
    [
      [x - 0.066, y0, z],
      [x + 0.066, y0, z],
    ],
    0.0065,
    0.0065,
    3.1,
    1,
    6,
  );
  shiTube(I, [at(-0.2), at(-0.07), at(0.06), at(0.21)], 0.03, 0.028, 3.1, 3, 12);
  const m0 = [x + 0.004, 0.4, z + 0.15];
  shiTube(I, [[x - 0.4, 0.5, z - 0.1], [x - 0.2, 0.455, z + 0.025], m0], 0.018, 0.016, 3.1, 3, 9);
  shiTube(
    I,
    [
      [x - 0.3, -0.03, z - 0.045],
      [x - 0.3, 0.25, z - 0.045],
      [x - 0.3, 0.53, z - 0.045],
    ],
    0.015,
    0.014,
    3.1,
    3,
    8,
  );
  const tip = at(0.185),
    hit = shishi.ph === 0 || (shishi.ph === 3 && shishi.a > 0.1) ? tip[1] + 0.01 : 0.0,
    w = 0.0042 + 0.0008 * Math.sin(world.time * 23);
  const sx = m0[0] - 0.001,
    sz = m0[2] + 0.012;
  shiTube(
    I,
    [
      [sx, m0[1] - 0.004, sz - 0.008],
      [sx, mix(m0[1], hit, 0.35), sz + 0.004],
      [sx, mix(m0[1], hit, 0.7), sz + 0.01],
      [sx, hit, sz + 0.012],
    ],
    w,
    w * 0.8,
    3.7,
    1,
    6,
    false,
  );
  const pr = shishi.ph === 2 ? Math.min(1, shishi.t * 2.4) : shishi.ph === 1 && shishi.a < -0.25 ? 1 : 0,
    mo = at(0.212);
  shiTube(
    I,
    [mo, [x, mo[1] * 0.72, mo[2] + 0.022], [x, mo[1] * 0.34, mo[2] + 0.036], [x, -0.01, mo[2] + 0.042]],
    0.017 * pr + 1e-5,
    0.01 * pr + 1e-5,
    3.7,
    1,
    7,
    false,
  );
  upload(M);
  if (I) {
    shiI = I;
    setIdx(M, I);
  }
}
