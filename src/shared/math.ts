/** Small numeric helpers used everywhere. Pure functions only. */

export type Vec2 = [x: number, y: number];
export type Vec3 = [x: number, y: number, z: number];
/** Any list of numbers used as a vector. */
export type Vec = readonly number[];

export const TAU = Math.PI * 2;

/** Makes something the first time it is asked for, and keeps it. */
export const once = <T>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

export const rand = (a: number, b: number) => a + Math.random() * (b - a);

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Unit vector. */
export const normalize = (v: Vec): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Brings an angle into -PI..PI. */
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Repeatable random number 0..1 for a pair of integers. */
export const hash = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth repeatable noise 0..1. */
export const valueNoise = (x: number, y: number) => {
  const i = Math.floor(x),
    j = Math.floor(y);
  let a = x - i,
    b = y - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
};

export const smoothstep = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

/** sRGB 0..255 to linear light. */
export const linearRgb = (r: number, g: number, b: number): Vec3 => [
  (r / 255) ** 2.2,
  (g / 255) ** 2.2,
  (b / 255) ** 2.2,
];

export const scale3 = (c: Vec, k: number): Vec3 => [c[0] * k, c[1] * k, c[2] * k];

export const mix3 = (a: Vec, b: Vec, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Approximate signed distance to an ellipsoid. */
export const ellipsoid = (p: Vec, c: Vec, r: Vec) => {
  const x = p[0] - c[0],
    y = p[1] - c[1],
    z = p[2] - c[2],
    a = Math.hypot(x / r[0], y / r[1], z / r[2]),
    b = Math.hypot(x / r[0] / r[0], y / r[1] / r[1], z / r[2] / r[2]) || 1e-6;
  return (a * (a - 1)) / b;
};

/** Minimum with a rounded seam, for melting two shapes together. */
export const smoothMin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/** Quadratic curve from a to c, pulled towards b. */
export const bezier = (a: Vec, b: Vec, c: Vec, t: number): Vec3 => {
  const at = (i: number) => (1 - t) * (1 - t) * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i];
  return [at(0), at(1), at(2)];
};
