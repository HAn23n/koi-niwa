/** Things standing in the garden in every season: stone lantern, mushrooms and the turtle's rock. */
import { ROCK, TORO } from '@/domain/pond';
import { ground } from '@/domain/terrain';
import { type Mesh, STRIDE, staticMesh, vert } from '@/engine/mesh';
import { lathe } from '@/scenes/builders';
import { TAU, clamp, hash } from '@/shared/math';
import { toWorld } from '@/shared/projection';

export interface Decor {
  toro: Mesh;
  mushrooms: Mesh;
  rock: Mesh;
}

let built: Decor | null = null;
export const decor = () => (built ??= { toro: buildToro(), mushrooms: buildMushrooms(), rock: buildRock() });

const buildToro = () =>
  staticMesh(5000, (M, I) => {
    const [x, z] = TORO,
      y = 0.055;
    lathe(
      M,
      I,
      [x, -0.03, z],
      [
        [0.235, 0],
        [0.23, 0.05],
        [0.17, 0.085],
        [0, 0.095],
      ],
      18,
      2,
      0,
      0.2,
      0.35,
    );
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.5;
      const c = [x + Math.cos(a) * 0.085, y, z + Math.sin(a) * 0.085];
      lathe(
        M,
        I,
        c,
        [
          [0.032, 0],
          [0.026, 0.05],
          [0.03, 0.105],
        ],
        8,
        2,
        a,
        0.5,
      );
    }
    const Y = y + 0.1;
    lathe(
      M,
      I,
      [x, Y, z],
      [
        [0.03, 0],
        [0.125, 0.006],
        [0.132, 0.03],
        [0.088, 0.042],
        [0.07, 0.046],
      ],
      6,
      2,
      0.26,
      0.5,
    );
    lathe(
      M,
      I,
      [x, Y + 0.044, z],
      [
        [0.074, 0],
        [0.074, 0.15],
      ],
      6,
      2,
      0.26,
      0.5,
    );
    for (let k = 0; k < 6; k++) {
      const a = 0.26 + ((k + 0.5) / 6) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a),
        rr = 0.0665,
        w = 0.027,
        h0 = Y + 0.06,
        h1_ = Y + 0.178,
        o = M.n;
      [
        [-1, h0],
        [1, h0],
        [1, h1_],
        [-1, h1_],
      ].forEach(([t, h], i) =>
        vert(
          M,
          x + ca * rr - sa * w * t,
          h,
          z + sa * rr + ca * w * t,
          ca,
          0,
          sa,
          [0.1, 0.9, 0.9, 0.1][i] * 0.5 + 0.02,
          [0.1, 0.1, 0.9, 0.9][i] * 0.3 + 0.03,
          5,
          0.5,
          0,
          0,
        ),
      );
      I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    lathe(
      M,
      I,
      [x, Y + 0.19, z],
      [
        [0.06, 0],
        [0.15, -0.01],
        [0.156, 0.008],
        [0.104, 0.044],
        [0.056, 0.072],
        [0.026, 0.084],
      ],
      6,
      2,
      0.26,
      0.6,
    );
    lathe(
      M,
      I,
      [x, Y + 0.272, z],
      [
        [0.026, 0],
        [0.034, 0.018],
        [0.026, 0.04],
        [0, 0.058],
      ],
      10,
      2,
      0,
      0.6,
    );
  });

const buildMushrooms = () =>
  staticMesh(9000, (M, I) => {
    const spots = [
      [640, 384, 5],
      [1165, 436, 6],
      [118, 692, 6],
      [1705, 652, 5],
      [1915, 1068, 4],
      [860, 374, 4],
      [52, 772, 4],
    ];
    spots.forEach(([px, py, n], si) => {
      const [cx, cz] = toWorld(px, py);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + si,
          q = 0.018 + 0.03 * Math.sqrt(i),
          mx = cx + Math.cos(a) * q * 1.5,
          mz = cz + Math.sin(a) * q,
          h = 0.05 + 0.045 * hash(i, si + 4),
          cr = 0.02 + 0.018 * hash(si, i + 9),
          by = Math.max(0, ground(mx, mz)) + 0.012,
          f = hash(i + 3, si);
        lathe(
          M,
          I,
          [mx, by, mz],
          [
            [0.0065, 0],
            [0.005, h * 0.5],
            [0.0045, h],
          ],
          7,
          2.7,
          0,
          f,
        );
        const o = M.n;
        lathe(
          M,
          I,
          [mx + 0.004 * Math.cos(a), by + h - 0.004, mz],
          [
            [0.004, 0.002],
            [cr * 0.92, 0],
            [cr, 0.006],
            [cr * 0.86, 0.016],
            [cr * 0.5, 0.026],
            [0, 0.03],
          ],
          12,
          2.7,
          0,
          f,
        );
        for (let v = o; v < M.n; v++) {
          M.d[v * STRIDE + 6] = 1;
          M.d[v * STRIDE + 7] = clamp((M.d[v * STRIDE + 1] - by - h + 0.004) / 0.03, 0, 1);
        }
      }
    });
  });

const buildRock = () =>
  staticMesh(900, (M, I) => {
    lathe(
      M,
      I,
      [ROCK[0], -0.22, ROCK[1]],
      [
        [0.24, 0],
        [0.225, 0.15],
        [0.19, 0.245],
        [0.115, 0.285],
        [0, 0.293],
      ],
      20,
      2,
      0,
      0.23,
      0.42,
    );
  });
