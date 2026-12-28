/**
 * Koi. One detailed fish is modelled once, lying straight; the vertex shader bends a copy of it along the spine of
 * every fish in the pond and moves its fins. The model is one unit long: x runs from the snout (0) to the root of the
 * tail (1), y is up, z is sideways.
 */
import { SPINE, fish, pond } from '@/domain/fish';
import { gl, uniformBlock } from '@/engine/gpu';
import { type Geometry, type Mesh, staticMesh, vert } from '@/engine/mesh';
import { FISH_FLOATS, MAX_FISH } from '@/engine/shaders/fish';
import { type Vec, type Vec3, TAU, clamp, mix, normalize, smoothstep } from '@/shared/math';

/** What a vertex belongs to. The shaders use the same numbers. */
const BODY = 0,
  PECTORAL = 1,
  PELVIC = 2,
  DORSAL = 3,
  ANAL = 4,
  TAIL = 5,
  EYE = 6,
  BARBEL = 7;

/** A curve through measured points that never overshoots them (Fritsch-Carlson). */
export function curve(points: readonly (readonly [number, number])[]) {
  const n = points.length,
    slope = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1],
      b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > points[i + 1][0]) i++;
    const [x0, y0] = points[i],
      [x1, y1] = points[i + 1],
      h = x1 - x0,
      t = clamp((x - x0) / h, 0, 1),
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * h * tangent[i] +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * h * tangent[i + 1]
    );
  };
}

/* Outlines of a grown koi: from above, along the back, and along the belly. */
const halfWidth = curve([
  [0, 0],
  [0.006, 0.02],
  [0.02, 0.0335],
  [0.045, 0.0455],
  [0.08, 0.0565],
  [0.13, 0.0685],
  [0.18, 0.0775],
  [0.24, 0.085],
  [0.32, 0.0925],
  [0.42, 0.0945],
  [0.52, 0.088],
  [0.62, 0.0745],
  [0.72, 0.0575],
  [0.81, 0.041],
  [0.89, 0.0275],
  [0.94, 0.0195],
  [0.975, 0.0125],
  [1, 0.004],
]);
const back = curve([
  [0, -0.012],
  [0.006, 0.003],
  [0.02, 0.0135],
  [0.045, 0.0255],
  [0.08, 0.0385],
  [0.13, 0.055],
  [0.18, 0.0695],
  [0.24, 0.084],
  [0.33, 0.099],
  [0.42, 0.103],
  [0.52, 0.098],
  [0.62, 0.0855],
  [0.72, 0.069],
  [0.81, 0.0535],
  [0.89, 0.044],
  [0.95, 0.0425],
  [1, 0.046],
]);
const belly = curve([
  [0, -0.012],
  [0.006, -0.024],
  [0.02, -0.0335],
  [0.045, -0.0425],
  [0.08, -0.053],
  [0.13, -0.066],
  [0.18, -0.0765],
  [0.24, -0.086],
  [0.33, -0.095],
  [0.42, -0.0965],
  [0.52, -0.09],
  [0.62, -0.076],
  [0.72, -0.0585],
  [0.81, -0.0455],
  [0.89, -0.0395],
  [0.95, -0.0395],
  [1, -0.043],
]);

const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2));

/** A point of the skin: `u` from snout to tail, `a` around it from the back (0) over the side to the belly (PI). */
function skin(u: number, a: number): Vec3 {
  const s = Math.sin(a),
    c = Math.cos(a),
    side = Math.abs(s),
    top = back(u),
    low = belly(u),
    middle = mix(low, top, 0.47),
    head = 1 - smoothstep(0.15, 0.27, u);
  // The head is flat on top and full in the cheeks; the body is an egg, narrower along the back.
  const flat = mix(1, 0.86, head),
    z = Math.sign(s) * side ** mix(1, 0.88, head) * halfWidth(u),
    h = c > 0 ? (top - middle) * c ** mix(1.06, flat, head) : (low - middle) * (-c) ** 0.92;
  // Gill covers stand a little proud and end in a clear step.
  const edge = 0.222 - 0.03 * (c + 0.15) ** 2,
    cover = smoothstep(0.35, 0.75, side) * smoothstep(0.11, 0.185, u) * (1 - smoothstep(edge, edge + 0.008, u));
  // A soft hollow in front of the eyes, and lips.
  const hollow = head * bump(u, 0.052, 0.018) * bump(side, 0.72, 0.25) * 0.004,
    lips = bump(u, 0.012, 0.007) * 0.0022;
  const out = cover * 0.0055 - hollow + lips;
  return [u, middle + h + c * out, z + Math.sign(s) * side * out];
}

const cross = (a: Vec, b: Vec): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const minus = (a: Vec, b: Vec): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

type Add = (
  nu: number,
  nv: number,
  at: (u: number, v: number) => Vec3,
  attributes: (u: number, v: number) => number[],
  /** A point inside a solid shape; normals then point away from it. */
  inside?: (u: number) => Vec3,
) => void;

/** Adds sheets of points to a mesh, with normals taken from their neighbours. */
const sheets =
  (g: Geometry, idx: number[]): Add =>
  (nu, nv, at, attributes, inside) => {
    const start = g.n,
      e = 1e-3;
    for (let i = 0; i <= nu; i++)
      for (let k = 0; k <= nv; k++) {
        const u = i / nu,
          v = k / nv,
          du = minus(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)),
          dv = minus(at(u, v + e), at(u, v - e)),
          p = at(u, v);
        let n = cross(du, dv);
        const l = Math.hypot(...n),
          from = inside && minus(p, inside(u)),
          sign = from && from[0] * n[0] + from[1] * n[1] + from[2] * n[2] < 0 ? -1 : 1;
        n = l > 1e-12 ? [(n[0] / l) * sign, (n[1] / l) * sign, (n[2] / l) * sign] : [-1, 0, 0];
        vert(g, ...p, ...n, ...attributes(u, v));
      }
    for (let i = 0; i < nu; i++)
      for (let k = 0; k < nv; k++) {
        const o = start + i * (nv + 1) + k,
          p = o + nv + 1;
        idx.push(o, p, o + 1, o + 1, p, p + 1);
      }
  };

const BODY_LENGTHS = 64,
  BODY_SIDES = 36;

/** Rows of points sit closer together where the shape turns quickly: at the snout and the gill covers. */
const along = curve([
  [0, 0],
  [0.12, 0.022],
  [0.34, 0.17],
  [0.48, 0.24],
  [1, 1],
]);

const koiBody = staticMesh(5200, (g, idx) => {
  const add = sheets(g, idx);
  add(
    BODY_LENGTHS,
    BODY_SIDES,
    (u, v) => skin(along(u), (v * 2 - 1) * Math.PI),
    (u, v) => [along(u), v * 2 - 1, BODY, 0, 0, 0, 0, 0],
    (u) => [along(u) + 0.002, mix(belly(along(u)), back(along(u)), 0.47), 0],
  );
  for (const side of [1, -1]) {
    // Eyes: slightly squashed balls, set into the head and looking out and a little forward.
    const centre = [0.083, 0.004, side * 0.0535],
      out = normalize([-0.22, 0.2, side]),
      forward = normalize(cross([0, 1, 0], out)),
      up = cross(out, forward);
    add(
      10,
      16,
      (u, v) => {
        const a = u * Math.PI * 0.62,
          b = v * TAU,
          x = Math.sin(a) * Math.cos(b) * 0.0125,
          y = Math.sin(a) * Math.sin(b) * 0.0125,
          z = Math.cos(a) * 0.0085;
        return [0, 1, 2].map((i) => centre[i] + forward[i] * x + up[i] * y + out[i] * z) as Vec3;
      },
      (u, v) => [u, v, EYE, 0, 0, side, 0, 0],
      () => centre.map((c, i) => c - out[i] * 0.006) as Vec3,
    );
    // Barbels: a long one at the corner of the mouth, a short one above it.
    for (const [x, y, z, length] of [
      [0.03, -0.024, 0.036, 0.034],
      [0.02, -0.012, 0.031, 0.016],
    ])
      add(
        6,
        6,
        (u, v) => {
          const b = v * TAU,
            r = 0.0022 * (1 - 0.75 * u);
          return [
            x + u * u * length * 0.65 + Math.cos(b) * r,
            y - u * length * 0.55 + Math.sin(b) * r,
            side * (z + u * length * 0.6) + Math.cos(b) * r,
          ];
        },
        (u, v) => [u, v, BARBEL, 0, 0, side, u, 0],
      );
  }
});

/** A fin: rays that start along `root` and spread out. `u` runs out along a ray, `v` from the first ray to the last. */
const koiFins = staticMesh(1500, (g, idx) => {
  const add = sheets(g, idx);
  const fin = (nu: number, nv: number, kind: number, side: number, rays: number, at: (u: number, v: number) => Vec3) =>
    add(nu, nv, at, (u, v) => [u, v, kind, rays, 0, side, u, v]);

  for (const side of [1, -1]) {
    const paddle = curve([
      [0, 0.15],
      [0.12, 0.18],
      [0.35, 0.19],
      [0.65, 0.165],
      [0.88, 0.125],
      [1, 0.085],
    ]);
    fin(12, 18, PECTORAL, side, 14, (u, v) => {
      const spread = mix(1.32, 0.22, v) - 0.26 * u * u,
        r = u * paddle(v);
      return [
        0.232 + v * 0.03 + Math.cos(spread) * r,
        -0.05 - v * 0.012 - 0.22 * r + Math.sin(v * Math.PI) * 0.022 * u,
        side * (0.074 + Math.sin(spread) * r),
      ];
    });
    fin(8, 10, PELVIC, side, 9, (u, v) => {
      const spread = mix(0.95, 0.12, v) - 0.2 * u * u,
        r = u * mix(0.098, 0.062, v ** 2);
      return [
        0.505 + v * 0.028 + Math.cos(spread) * r,
        -0.074 - v * 0.006 - 0.42 * r,
        side * (0.036 + Math.sin(spread) * r),
      ];
    });
  }
  const sail = curve([
    [0, 0.05],
    [0.07, 0.088],
    [0.16, 0.093],
    [0.35, 0.07],
    [0.7, 0.05],
    [0.93, 0.047],
    [1, 0.03],
  ]);
  fin(7, 26, DORSAL, 0, 21, (u, v) => {
    const x = mix(0.375, 0.735, v),
      r = u * sail(v);
    return [x + r * 0.62, back(x) - 0.004 + r * 0.86, 0];
  });
  fin(7, 10, ANAL, 0, 8, (u, v) => {
    const x = mix(0.775, 0.845, v),
      r = u * mix(0.085, 0.04, Math.max(0, v) ** 0.8);
    return [x + r * 0.8, belly(x) + 0.004 - r * 0.72, 0];
  });
  fin(14, 26, TAIL, 0, 22, (u, v) => {
    const s = v * 2 - 1,
      spread = s * 0.6 + s * Math.abs(s) * 0.06 * u,
      r = u * (0.115 + 0.145 * Math.abs(s) ** 1.25);
    return [0.975 + 0.012 * s * s + Math.cos(spread) * r, 0.0015 + s * 0.041 + Math.sin(spread) * r * 1.02, 0];
  });
});

const block = uniformBlock(MAX_FISH * FISH_FLOATS);
const data = new Float32Array(MAX_FISH * FISH_FLOATS);
let count = 0;

/** Hands the shaders the spine and mood of every fish, deepest first so that fins blend correctly. */
export function buildFish() {
  const all = [...fish, ...pond.fry].sort((a, b) => a.y - b.y);
  count = Math.min(MAX_FISH, all.length);
  for (let i = 0; i < count; i++) {
    const f = all[i],
      o = i * FISH_FLOATS;
    for (let j = 0; j < SPINE; j++) {
      data[o + j * 2] = f.sx[j];
      data[o + j * 2 + 1] = f.sz[j];
    }
    const pitch = clamp((f.y > -0.06 ? 1 : 0) * 0.1 + f.nib * 0.2, 0, 0.16),
      p = o + SPINE * 2;
    data[p] = f.y;
    data[p + 1] = pitch;
    data[p + 2] = f.L;
    data[p + 3] = f.ph % (TAU * 2);
    data[p + 4] = 0.03 + 0.055 * clamp(f.sp * 2.2, 0, 1);
    data[p + 5] = f.sp;
    data[p + 6] = f.bend;
    data[p + 7] = f.pec % (TAU * 2);
    data[p + 8] = f.kind;
    data[p + 9] = f.seed;
    data[p + 10] = f.nib;
    data[p + 11] = 0;
  }
  if (count) block.fill(data, count * FISH_FLOATS);
}

const draw = (m: Mesh) => {
  if (!count) return;
  block.bind();
  gl.bindVertexArray(m.vao);
  gl.drawElementsInstanced(gl.TRIANGLES, m.cnt, gl.UNSIGNED_INT, 0, count);
};
export const drawFishBodies = () => draw(koiBody);
export const drawFishFins = () => draw(koiFins);
