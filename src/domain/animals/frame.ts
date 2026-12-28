/** Local axes (forward, up, side) for a body with a heading and a pitch. */

import type { Vec, Vec3 } from '@/shared/math';

export const frameOf = (yaw: number, pit: number): [Vec3, Vec3, Vec3] => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    cp = Math.cos(pit),
    sp = Math.sin(pit);
  return [
    [c * cp, sp, s * cp],
    [-c * sp, cp, -s * sp],
    [-s, 0, c],
  ];
};

/** Point `p` moved along the three axes. */
export const offset = (p: Vec, F: Vec, U: Vec, S: Vec, a: number, b: number, d: number): Vec3 => [
  p[0] + F[0] * a + U[0] * b + S[0] * d,
  p[1] + F[1] * a + U[1] * b + S[1] * d,
  p[2] + F[2] * a + U[2] * b + S[2] * d,
];
