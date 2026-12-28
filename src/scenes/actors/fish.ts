/** Fish bodies as tubes along the spine, then the fins. */
import { SPINE, fish, pond } from '@/domain/fish';
import { gl } from '@/engine/gpu';
import { STRIDE, changed, mesh, setIdx, upload, vert } from '@/engine/mesh';
import { clamp, mix } from '@/shared/math';

export const BODY_U = 40;

export const BODY_V = 14;

export const profile = (t: number, p: number[][]) => {
  for (let i = 1; i < p.length; i++)
    if (t <= p[i][0]) {
      const a = p[i - 1],
        b = p[i];
      let k = (t - a[0]) / (b[0] - a[0]);
      k = k * k * (3 - 2 * k);
      return mix(a[1], b[1], k);
    }
  return p[p.length - 1][1];
};

const halfWidth = (u: number) =>
  u < 0.09
    ? 0.062 * Math.sqrt(1 - ((0.09 - u) / 0.09) ** 2) * 0.98 + 0.001
    : profile(u, [
        [0.09, 0.0618],
        [0.22, 0.083],
        [0.36, 0.09],
        [0.55, 0.077],
        [0.78, 0.04],
        [0.92, 0.021],
        [1, 0.017],
      ]);

const halfHeight = (u: number) =>
  u < 0.09
    ? 0.058 * Math.sqrt(1 - ((0.09 - u) / 0.09) ** 2) * 0.98 + 0.001
    : profile(u, [
        [0.09, 0.0575],
        [0.24, 0.088],
        [0.4, 0.104],
        [0.58, 0.088],
        [0.8, 0.05],
        [0.93, 0.036],
        [1, 0.04],
      ]);

/* The body is an oval tube along the spine; the fins are added after it */
const MAX_FISH = 36;

export const fishBody = mesh(MAX_FISH * (BODY_U + 1) * (BODY_V + 1));

export const fishFins = mesh(MAX_FISH * 420);

{
  const a: number[] = [];
  for (let f = 0; f < MAX_FISH; f++)
    for (let i = 0; i < BODY_U; i++)
      for (let k = 0; k < BODY_V; k++) {
        const o = f * (BODY_U + 1) * (BODY_V + 1) + i * (BODY_V + 1) + k,
          p = o + BODY_V + 1;
        a.push(o, p, o + 1, o + 1, p, p + 1);
      }
  setIdx(fishBody, a);
}

const finIdx: number[] = [];

let finNeed = true;

function finGrid(nu: number, nv: number, fn: (i: number, k: number) => void) {
  const b = fishFins,
    s = b.n;
  for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) fn(i / nu, k / nv);
  if (finNeed)
    for (let i = 0; i < nu; i++)
      for (let k = 0; k < nv; k++) {
        const o = s + i * (nv + 1) + k,
          p = o + nv + 1;
        finIdx.push(o, p, o + 1, o + 1, p, p + 1);
      }
}

const RU: number[] = [];

const RW: number[] = [];

const RH: number[] = [];

const RSW: number[] = [];

const RSH: number[] = [];

const RS: number[] = [];

const RC: number[] = [];

const HHM = halfHeight(0.4);

for (let i = 0; i <= BODY_U; i++) {
  const t = i / BODY_U,
    u = t < 0.25 ? t * t * 1.6 + t * 0.2 : mix(0.15, 1, (t - 0.25) / 0.75),
    e = 0.012,
    a = Math.max(0, u - e),
    b = Math.min(1, u + e);
  RU.push(u);
  RW.push(halfWidth(u));
  RH.push(halfHeight(u));
  RSW.push((halfWidth(b) - halfWidth(a)) / (b - a));
  RSH.push((halfHeight(b) - halfHeight(a)) / (b - a));
}

for (let k = 0; k <= BODY_V; k++) {
  const a = ((k / BODY_V) * 2 - 1) * Math.PI;
  RS.push(Math.sin(a));
  RC.push(Math.cos(a));
}

export function buildFish() {
  fishBody.n = fishFins.n = 0;
  finNeed = changed('fin', fish.length + pond.fry.length);
  if (finNeed) finIdx.length = 0;
  const order = [...fish, ...pond.fry].sort((a, b) => a.y - b.y);
  for (const f of order) {
    const L = f.L,
      am = 0.03 + 0.055 * clamp(f.sp * 2.2, 0, 1);
    const at = (u: number) => {
      const q = clamp(u, 0, 1) * (SPINE - 1),
        i = Math.min(SPINE - 2, q | 0),
        t = q - i;
      return [mix(f.sx[i], f.sx[i + 1], t), mix(f.sz[i], f.sz[i + 1], t)];
    };
    const wv = (u: number) => Math.sin(f.ph - u * 4.6) * L * am * (0.1 + 0.05 * Math.cos(u * 3) + 1.05 * u * u);
    const fr = (u: number) => {
      const p = at(u),
        a = at(Math.max(0, u - 0.04)),
        b = at(Math.min(1, u + 0.04));
      const ax = a[0] - b[0],
        az = a[1] - b[1],
        l = Math.hypot(ax, az) || 1,
        dx = ax / l,
        dz = az / l;
      const w = wv(u),
        s = (wv(u + 0.03) - wv(u - 0.03)) / (0.06 * L);
      let fx = dx + dz * s,
        fz = dz - dx * s;
      const m = Math.hypot(fx, fz);
      fx /= m;
      fz /= m;
      return { x: p[0] - dz * w, z: p[1] + dx * w, fx, fz, rx: -fz, rz: fx };
    };
    const pitch = clamp((f.y > -0.06 ? 1 : 0) * 0.1 + f.nib * 0.2, 0, 0.16),
      Y = (u: number) => f.y - pitch * L * u * 0.8;
    const D = fishBody.d,
      by0 = HHM * L;
    let o = fishBody.n * STRIDE;
    for (let i = 0; i <= BODY_U; i++) {
      const u = RU[i],
        c = fr(u),
        hw = RW[i] * L,
        hh = RH[i] * L,
        sw = RSW[i],
        sh = RSH[i],
        y0 = Y(u) - by0;
      for (let k = 0; k <= BODY_V; k++) {
        const s = RS[k],
          co = RC[k];
        const nx = (c.rx * s) / hw,
          nz = (c.rz * s) / hw,
          ny = co / hh;
        const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz),
          sl = Math.abs(s) * sw + Math.abs(co) * sh;
        D[o] = c.x + c.rx * s * hw;
        D[o + 1] = y0 + co * hh * (co > 0 ? 0.95 : 0.8);
        D[o + 2] = c.z + c.rz * s * hw;
        D[o + 3] = nx * l + c.fx * sl;
        D[o + 4] = ny * l;
        D[o + 5] = nz * l + c.fz * sl;
        D[o + 6] = u;
        D[o + 7] = (k / BODY_V) * 2 - 1;
        D[o + 8] = 0;
        D[o + 9] = 0;
        D[o + 10] = f.kind;
        D[o + 11] = f.seed;
        D[o + 12] = 0;
        D[o + 13] = 0;
        o += STRIDE;
      }
    }
    fishBody.n += (BODY_U + 1) * (BODY_V + 1);
    const base = (u: number) => Y(u) - halfHeight(0.4) * L;
    /* Pectoral and pelvic fins */
    for (const [u0, len, wd, spr, yo] of [
      [0.25, 0.185, 0.135, 0.95, -0.035],
      [0.56, 0.1, 0.07, 0.75, -0.055],
    ])
      for (const d of [1, -1]) {
        const c = fr(u0),
          fl = Math.sin(f.pec + (d > 0 ? 0 : 0.5) + u0 * 4) * 0.22,
          open = spr + fl * 0.8 - clamp(f.sp - 0.2, 0, 0.4) * 1.1 + clamp(-d * f.bend * 0.25, -0.2, 0.3);
        const bx = c.x + c.rx * d * halfWidth(u0) * L * 0.85,
          bz = c.z + c.rz * d * halfWidth(u0) * L * 0.85,
          by = base(u0) + yo * L;
        finGrid(6, 7, (i: number, k: number) => {
          const an = open + (k - 0.5) * mix(0.35, 1.05, i),
            r = i * len * L * (1 - 0.32 * Math.abs(k - 0.35) ** 1.6 * 1.9) + (k - 0.5) * 0,
            ca = -Math.cos(an),
            sa = Math.sin(an);
          const ox = (k - 0.5) * wd * L * 0.28;
          const x = bx + c.fx * (ca * r + ox * -1) + c.rx * d * sa * r,
            z = bz + c.fz * (ca * r + ox * -1) + c.rz * d * sa * r,
            y = by + Math.sin(i * 2.2 + fl * 5) * 0.012 * L - i * 0.02 * L + fl * i * len * L * 0.5;
          vert(fishFins, x, y, z, c.rx * d * 0.25, 1, c.rz * d * 0.25, i, 0, 1, k * 9, f.kind, f.seed);
        });
      }
    /* Dorsal fin */
    finGrid(12, 3, (i: number, k: number) => {
      const u = mix(0.36, 0.7, i),
        c = fr(u),
        h = 0.062 * Math.sin(Math.min(1, i * 3.2 + 0.12) * 1.57) * (1 - 0.62 * i) * L * k,
        ln = Math.sin(f.ph * 0.5 - i * 2) * 0.25 * h;
      vert(
        fishFins,
        c.x - c.fx * h * 0.55 + c.rx * ln,
        base(u) + halfHeight(u) * L * 0.92 + h,
        c.z - c.fz * h * 0.55 + c.rz * ln,
        c.rx,
        0.5,
        c.rz,
        k * 0.8 + 0.05,
        0,
        1,
        i * 14,
        f.kind,
        f.seed,
      );
    });
    /* Forked tail */
    {
      const c = fr(1),
        sw = Math.sin(f.ph - 5.3) * 0.55 * (0.4 + clamp(f.sp * 2, 0, 0.8)),
        by = base(1);
      finGrid(8, 12, (i: number, k: number) => {
        const s = k * 2 - 1,
          fk = 0.58 + 0.42 * Math.abs(s) ** 1.3,
          r = i * 0.225 * L * fk,
          an = s * 0.62,
          yaw = sw * i * (0.7 + 0.3 * Math.abs(s));
        const b = r * Math.cos(an),
          h = (s * 0.036 * (1 - i) + Math.sin(an) * i * fk * 0.225 * 1.02) * L,
          til = h * 0.55;
        const cy = Math.cos(yaw),
          sy = Math.sin(yaw);
        const bx = -c.fx * cy + c.rx * sy,
          bz = -c.fz * cy + c.rz * sy;
        vert(
          fishFins,
          c.x + c.fx * 0.012 * L + bx * b + c.rx * til,
          by + h * 0.78,
          c.z + c.fz * 0.012 * L + bz * b + c.rz * til,
          c.rx * cy + c.fx * sy,
          0.75,
          c.rz * cy + c.fz * sy,
          i,
          0,
          1,
          k * 13,
          f.kind,
          f.seed,
        );
      });
    }
  }
  gl.bindVertexArray(null);
  upload(fishBody);
  upload(fishFins);
  if (finNeed) setIdx(fishFins, finIdx);
}
