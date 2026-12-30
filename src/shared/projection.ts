/**
 * The reference camera. The garden was laid out against one 2048x1152 frame, so every fixed position in the
 * scene is written as a pixel of that frame and turned into metres here. The water surface is y = 0.
 */

import type { Vec, Vec2, Vec3 } from '@/shared/math';

export const IMG_W = 2048;

export const IMG_H = 1152;

export const FOCAL = 1700;

export const CAM_H = 3.0;

export const CAM_PITCH = 0.715;

export const SIN_P = Math.sin(CAM_PITCH);

export const COS_P = Math.cos(CAM_PITCH);

/** Pixel of the reference frame to [x, z] on the water. */
export function toWorld(px: number, py: number): Vec2 {
  const a = (px - IMG_W / 2) / FOCAL,
    b = -(py - IMG_H / 2) / FOCAL,
    dy = b * COS_P - SIN_P,
    dz = -b * SIN_P - COS_P,
    t = -CAM_H / dy;
  return [a * t, dz * t];
}

/** The same pixel at height `h` above the water. */
export function atH(px: number, py: number, h: number): Vec3 {
  const [x, z] = toWorld(px, py),
    k = (CAM_H - h) / CAM_H;
  return [x * k, h, z * k];
}

/** The point `D` metres from the camera along that pixel. */
export function atD(px: number, py: number, D: number): Vec3 {
  const a = (px - IMG_W / 2) / FOCAL,
    b = -(py - IMG_H / 2) / FOCAL,
    y = b * COS_P - SIN_P,
    z = -b * SIN_P - COS_P,
    l = Math.hypot(a, y, z);
  return [(a / l) * D, CAM_H + (y / l) * D, (z / l) * D];
}

/** World point to [pixel x, pixel y, depth]. */
export function toPix(x: number, y: number, z: number): Vec3 {
  const Y = y - CAM_H,
    yc = Y * COS_P - z * SIN_P,
    zc = -Y * SIN_P - z * COS_P;
  return [IMG_W / 2 + (FOCAL * x) / zc, IMG_H / 2 - (FOCAL * yc) / zc, zc];
}

export const POOL_X0 = -3.1;

export const POOL_X1 = 3.1;

export const POOL_Z0 = -5.1;

export const POOL_Z1 = -1.1;

export const POOL_W = POOL_X1 - POOL_X0;

export const POOL_H = POOL_Z1 - POOL_Z0;

/** Whether the reference camera can see a point, with a margin in pixels. */
export const onScreen = (p: Vec, m = 70) => {
  const q = toPix(p[0], p[1], p[2]);
  return q[0] > -m && q[0] < IMG_W + m && q[1] > -m && q[1] < IMG_H + m;
};
