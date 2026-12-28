/** Shared pen for small animals: ellipsoids, limbs and sculpted shapes appended to one mesh. */
import { type Mesh, STRIDE, mesh, setIdx, upload, vert } from '@/engine/mesh';
import { type Vec, type Vec3, TAU, clamp, mix, normalize } from '@/shared/math';

export const pen = { idx: [] as number[], need: true, solid: 0 };
/** A mesh of its own that is drawn with the shared pen. */
export interface Part {
  m: Mesh;
  i: number[] | null;
}
export interface Sculpture {
  P: Float32Array;
  N: Float32Array;
  nu: number;
  nv: number;
  n: number;
}

export const sculptInto = (o: Part, fn: () => void) => {
  const sv = [critters.d, critters.n, pen.idx, pen.need] as const;
  critters.d = o.m.d;
  critters.n = 0;
  pen.idx = o.i || [];
  pen.need = !o.i;
  fn();
  o.m.n = critters.n;
  const nw = !o.i;
  o.i = pen.idx;
  [critters.d, critters.n, pen.idx, pen.need] = sv;
  upload(o.m);
  if (nw) setIdx(o.m, o.i);
};

export function sculpt(nu: number, nv: number, c: Vec, f: (p: Vec) => number) {
  const P: number[] = [],
    N: number[] = [],
    e = 0.004;
  for (let i = 0; i <= nu; i++)
    for (let k = 0; k <= nv; k++) {
      const th = (i / nu) * Math.PI,
        ph = (k / nv) * TAU,
        d = [Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)],
        at = (q: number) => [c[0] + d[0] * q, c[1] + d[1] * q, c[2] + d[2] * q];
      let hi = 2.2;
      while (hi > 0.05 && f(at(hi)) > 0) hi -= 0.03;
      let lo = hi;
      hi += 0.03;
      for (let q = 0; q < 12; q++) {
        const m = (lo + hi) / 2;
        f(at(m)) > 0 ? (hi = m) : (lo = m);
      }
      const p = at(lo),
        n = normalize(
          [0, 1, 2].map((j) => {
            const a = [...p],
              b = [...p];
            a[j] += e;
            b[j] -= e;
            return f(a) - f(b);
          }),
        );
      P.push(...p);
      N.push(...n);
    }
  return { P: new Float32Array(P), N: new Float32Array(N), nu, nv, n: P.length / 3 } as Sculpture;
}

/* Places a sculpted shape in the scene. */
export function place(
  m: Sculpture,
  o: Vec,
  F: Vec,
  U: Vec,
  S_: Vec,
  Z: number,
  sy: number,
  part: number,
  v: number,
  al: number,
  op: number,
  kind = 10,
) {
  const D = critters.d,
    s = critters.n;
  let k = s * STRIDE;
  for (let i = 0; i < m.n; i++) {
    const j = i * 3,
      x = m.P[j],
      y = m.P[j + 1],
      z = m.P[j + 2],
      a = m.N[j],
      b = m.N[j + 1],
      c = m.N[j + 2],
      Y = y * sy;
    for (let q = 0; q < 3; q++) {
      D[k + q] = o[q] + (F[q] * x + U[q] * Y + S_[q] * z) * Z;
      D[k + 3 + q] = F[q] * a + U[q] * b + S_[q] * c;
    }
    D[k + 6] = x;
    D[k + 7] = y;
    D[k + 8] = z;
    D[k + 9] = part;
    D[k + 10] = kind;
    D[k + 11] = v;
    D[k + 12] = al;
    D[k + 13] = op;
    k += STRIDE;
  }
  critters.n += m.n;
  if (pen.need)
    for (let i = 0; i < m.nu; i++)
      for (let q = 0; q < m.nv; q++) {
        const a = s + i * (m.nv + 1) + q,
          b = a + m.nv + 1;
        pen.idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
}

/** Something rigid, modelled once around its own origin with the pen, then stamped into the scene every frame. */
export interface Cast {
  d: Float32Array;
  n: number;
  idx: number[];
}

export function cast(maxVertices: number, model: () => void): Cast {
  const saved = [critters.d, critters.n, pen.idx, pen.need] as const,
    d = new Float32Array(maxVertices * STRIDE);
  critters.d = d;
  critters.n = 0;
  pen.idx = [];
  pen.need = true;
  model();
  const n = critters.n,
    idx = pen.idx;
  [critters.d, critters.n, pen.idx, pen.need] = saved;
  if (n > maxVertices) throw new Error(`A cast needs room for ${n} vertices, not ${maxVertices}`);
  return { d: d.slice(0, n * STRIDE), n, idx };
}

/** Puts a cast at `o`, turned to the axes F, U and S and enlarged `Z` times. `thick` scales it along U only. */
export function stamp(c: Cast, o: Vec, F: Vec, U: Vec, S: Vec, Z: number, thick = 1) {
  const D = critters.d,
    s = critters.n;
  D.set(c.d, s * STRIDE);
  for (let i = 0; i < c.n; i++) {
    const j = i * STRIDE,
      k = (s + i) * STRIDE,
      x = c.d[j] * Z,
      y = c.d[j + 1] * Z * thick,
      z = c.d[j + 2] * Z,
      a = c.d[j + 3],
      b = c.d[j + 4],
      e = c.d[j + 5];
    for (let q = 0; q < 3; q++) {
      D[k + q] = o[q] + F[q] * x + U[q] * y + S[q] * z;
      D[k + 3 + q] = F[q] * a + U[q] * b + S[q] * e;
    }
  }
  critters.n += c.n;
  if (pen.need) for (const i of c.idx) pen.idx.push(s + i);
}

/** Says what was drawn since vertex `from`: its kind and part, and optionally other pattern coordinates. */
export function label(from: number, kind: number, part: number, coordinates?: (d: Float32Array, o: number) => Vec) {
  for (let i = from; i < critters.n; i++) {
    const o = i * STRIDE,
      q = coordinates?.(critters.d, o) ?? [critters.d[o + 6], critters.d[o + 7], 0];
    critters.d.set([q[0], q[1], q[2], part, kind, 0, 1, 1], o + 6);
  }
}
/** Pattern coordinates that are simply the position in the model. */
export const byPlace = (d: Float32Array, o: number): Vec => [d[o], d[o + 1], d[o + 2]];

/** A smooth sheet given by a function, with normals that point away from `inside`. */
export function sheet(nu: number, nv: number, at: (u: number, v: number) => Vec, inside?: Vec) {
  const e = 1e-3;
  surface(nu, nv, (u, v) => {
    const p = at(u, v),
      a = at(Math.min(1, u + e), v),
      b = at(Math.max(0, u - e), v),
      c = at(u, v + e),
      d = at(u, v - e),
      x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]],
      n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
      l = Math.hypot(...n) || 1,
      out = inside && n[0] * (p[0] - inside[0]) + n[1] * (p[1] - inside[1]) + n[2] * (p[2] - inside[2]) < 0 ? -l : l;
    vert(critters, ...(p as Vec3), n[0] / out, l > 1e-9 ? n[1] / out : 1, n[2] / out, u, v, 0, 0, 0, 0, 0, 0);
  });
}

export const critters = mesh(14000);

export function surface(nu: number, nv: number, fn: (u: number, v: number) => void) {
  const b = critters,
    s = b.n;
  for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) fn(i / nu, k / nv);
  for (let i = 0; i < nu; i++)
    for (let k = 0; k < nv; k++) {
      const o = s + i * (nv + 1) + k,
        p = o + nv + 1;
      pen.need && pen.idx.push(o, p, o + 1, o + 1, p, p + 1);
    }
}

/* Ellipsoid at `c` with axes forward, up, side and radii `a`, `b`, `d` along them. */
const sphereCache: Record<number, Float32Array> = {};

const sphere = (nu: number, nv: number) =>
  sphereCache[nu * 100 + nv] ||
  (sphereCache[nu * 100 + nv] = (() => {
    const a: number[] = [];
    for (let i = 0; i <= nu; i++)
      for (let k = 0; k <= nv; k++) {
        const th = (i / nu) * Math.PI,
          ph = (k / nv) * TAU;
        a.push(Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), i / nu, k / nv);
      }
    return new Float32Array(a);
  })());

export function blob(
  c: Vec,
  F: Vec,
  U: Vec,
  S: Vec,
  a: number,
  b: number,
  d: number,
  kind: number,
  seed: number,
  part: number,
  nu = 8,
  nv = 12,
) {
  const t = sphere(nu, nv),
    D = critters.d,
    s = critters.n,
    N = (nu + 1) * (nv + 1);
  let o = s * STRIDE;
  const f0 = F[0],
    f1 = F[1],
    f2 = F[2],
    u0 = U[0],
    u1 = U[1],
    u2 = U[2],
    s0 = S[0],
    s1 = S[1],
    s2 = S[2];
  for (let i = 0; i < N; i++) {
    const j = i * 5,
      x = t[j],
      y = t[j + 1],
      z = t[j + 2],
      xa = x * a,
      yb = y * b,
      zd = z * d,
      X = x / a,
      Y = y / b,
      Z = z / d,
      n0 = f0 * X + u0 * Y + s0 * Z,
      n1 = f1 * X + u1 * Y + s1 * Z,
      n2 = f2 * X + u2 * Y + s2 * Z,
      l = 1 / (Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) || 1);
    D[o] = c[0] + f0 * xa + u0 * yb + s0 * zd;
    D[o + 1] = c[1] + f1 * xa + u1 * yb + s1 * zd;
    D[o + 2] = c[2] + f2 * xa + u2 * yb + s2 * zd;
    D[o + 3] = n0 * l;
    D[o + 4] = n1 * l;
    D[o + 5] = n2 * l;
    D[o + 6] = part === 1 ? t[j + 4] : t[j + 3];
    D[o + 7] = part === 1 ? t[j + 3] : t[j + 4];
    D[o + 8] = part;
    D[o + 9] = y;
    D[o + 10] = kind;
    D[o + 11] = seed;
    D[o + 12] = 0;
    D[o + 13] = 0;
    o += STRIDE;
  }
  critters.n += N;
  if (pen.need)
    for (let i = 0; i < nu; i++)
      for (let k = 0; k < nv; k++) {
        const o = s + i * (nv + 1) + k,
          p = o + nv + 1;
        pen.idx.push(o, p, o + 1, o + 1, p, p + 1);
      }
}

const RINGS = 16,
  SIDES = 8;
const SIDE_COS = Array.from({ length: SIDES + 1 }, (_, k) => Math.cos((k / SIDES) * TAU));
const SIDE_SIN = Array.from({ length: SIDES + 1 }, (_, k) => Math.sin((k / SIDES) * TAU));

/** A round tube through the points `P`, with radius `rd` at each. */
export function limb(P: Vec[], rd: number[]) {
  const last = P.length - 1,
    start = critters.n;
  const spline = (t: number, axis: number) => {
    const q = clamp(t, 0, 0.9999) * last,
      i = q | 0,
      f = q - i;
    const a = P[Math.max(0, i - 1)][axis],
      b = P[i][axis],
      c = P[i + 1][axis],
      d = P[Math.min(last, i + 2)][axis];
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  };
  for (let r = 0; r <= RINGS; r++) {
    const u = r / RINGS,
      ahead = Math.min(1, u + 0.03),
      behind = Math.max(0, u - 0.03),
      cx = spline(u, 0),
      cy = spline(u, 1),
      cz = spline(u, 2);
    let dx = spline(ahead, 0) - spline(behind, 0),
      dy = spline(ahead, 1) - spline(behind, 1),
      dz = spline(ahead, 2) - spline(behind, 2);
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    const flat = Math.hypot(dz, dx) || 1,
      xx = -dz / flat,
      xz = dx / flat,
      yx = dy * xz,
      yy = dz * xx - dx * xz,
      yz = -dy * xx,
      q = clamp(u, 0, 0.9999) * last,
      i = q | 0,
      radius = mix(rd[i], rd[i + 1], q - i) * (u > 0.985 ? 0.05 : 1);
    for (let k = 0; k <= SIDES; k++) {
      const c = SIDE_COS[k],
        s = SIDE_SIN[k],
        nx = xx * c + yx * s,
        ny = yy * s,
        nz = xz * c + yz * s;
      vert(critters, cx + nx * radius, cy + ny * radius, cz + nz * radius, nx, ny, nz, u, k / SIDES, 2, 0, 4, 0);
    }
  }
  if (!pen.need) return;
  for (let r = 0; r < RINGS; r++)
    for (let k = 0; k < SIDES; k++) {
      const o = start + r * (SIDES + 1) + k,
        p = o + SIDES + 1;
      pen.idx.push(o, p, o + 1, o + 1, p, p + 1);
    }
}
