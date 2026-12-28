/** Height of the ground, the moss mounds and the gravel path. */
import { shoreDist } from '@/domain/pond';
import { clamp, mix, smoothstep, valueNoise } from '@/shared/math';

/* Depth of the shrub belt behind the shore */
const band = (x: number, z: number) =>
  z > -4.05 ? 3 : mix(0.8, 1.05, valueNoise(x * 1.3, 3)) - 0.22 * smoothstep(0.6, 1.6, x) * smoothstep(-5.6, -4.8, z);

export const pathW = (x: number, z: number) => {
  const d = -shoreDist(x, z);
  return (
    smoothstep(band(x, z) - 0.12, band(x, z) + 0.05, d) *
    smoothstep(-0.15, 0.35, x + 0.25 * Math.sin(z * 2)) *
    smoothstep(-6.75, -6.6, z)
  );
};

export function mound(x: number, z: number) {
  const d = -shoreDist(x, z);
  if (d < 0) return 0;
  const b = band(x, z);
  let h = 0;
  if (d < b) {
    const t = d / Math.min(b, 0.95);
    h = 0.36 * Math.min(1, Math.sqrt(Math.min(1, t * 2.6))) * (b > 2 ? 1 : Math.sqrt(clamp((b - d) / 0.28, 0, 1)));
  }
  if (x > -0.2 && z < -6.65 && z > -7.3) h = 0.28 * Math.sqrt(Math.max(0, 1 - ((z + 6.97) / 0.34) ** 2));
  return h * (0.72 + 0.56 * valueNoise(x * 2.6 + 7, z * 2.6));
}

export const ground = (x: number, z: number) => {
  const d = -shoreDist(x, z);
  return d < 0 ? Math.max(-0.6, d * 1.2) : Math.min(0.09, d * 0.7) + 0.02 * valueNoise(x * 3, z * 3);
};
