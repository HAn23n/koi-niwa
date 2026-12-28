/** Paper lanterns that carry a short wish across the pond. They are never saved or sent anywhere. */
import { found } from '@/domain/book';
import { FLOAT_LAMPS, swimDist } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { clamp, rand } from '@/shared/math';

export interface Wish {
  t: string;
  slot: number;
  x: number;
  z: number;
  yaw: number;
  spin: number;
  life: number;
  k: number;
  vx: number;
  show: number;
}

/** Paper and ink of a wish lantern. */
export const WISH_COLORS = [
  { id: 'cream', paper: '#f6e3b8', ink: '#3a2413' },
  { id: 'pink', paper: '#f6bccb', ink: '#54162a' },
  { id: 'red', paper: '#d8462f', ink: '#fff0d2' },
  { id: 'sky', paper: '#b9dbea', ink: '#15364a' },
] as const;

export const wishes: Wish[] = [];

export function sendWish(t: string, ci: number) {
  found('wish');
  if (wishes.length >= 6) wishes.shift();
  const used = wishes.map((w) => w.slot),
    slot = [0, 1, 2, 3, 4, 5].find((i) => !used.includes(i))!;
  emit('wishInk', t, slot, ci);
  let x = -0.4,
    bs = -1;
  for (let i = 0; i < 14; i++) {
    const q = rand(-0.95, 0.12),
      d = Math.min(
        9,
        ...wishes.map((w) => Math.hypot(w.x - q, w.z + 2.12)),
        ...FLOAT_LAMPS.map((f) => Math.hypot(f[0] - q, f[1] + 2.12)),
      );
    if (d > bs) {
      bs = d;
      x = q;
    }
  }
  wishes.push({
    t,
    slot,
    x,
    z: -2.12,
    yaw: rand(-0.35, 0.35),
    spin: rand(-0.02, 0.02),
    life: rand(210, 260),
    k: 0,
    vx: rand(-0.012, 0.012),
    show: 7,
  });
  ripple(x, -2.12, 0.09, -0.03);
  emit('chime', x);
  emit('wishesChanged');
}

export function stepWish(dt: number) {
  for (const w of wishes) {
    w.life -= dt;
    w.show = Math.max(0, w.show - dt);
    w.k = clamp(w.k + (w.life > 8 ? dt * 0.7 : -dt * 0.13), 0, 1);
    w.vx += (Math.sin(world.time * 0.06 + w.slot * 2) * 0.012 - w.vx) * dt * 0.2;
    let vz = -0.017;
    const e = 0.08,
      d = swimDist(w.x, w.z);
    if (d < 0.34) {
      const gx = swimDist(w.x + e, w.z) - swimDist(w.x - e, w.z),
        gz = swimDist(w.x, w.z + e) - swimDist(w.x, w.z - e);
      w.vx += gx * dt * 0.35;
      vz += ((gz * 0.12 * (0.34 - d)) / 0.34) * 2;
    }
    for (const o of [...wishes, ...(settings.lamps ? FLOAT_LAMPS.map((f) => ({ x: f[0], z: f[1] })) : [])])
      if (o !== w) {
        const a = w.x - o.x,
          b = w.z - o.z,
          q = Math.hypot(a, b);
        if (q < 0.36) {
          w.vx += ((a || 0.01) / (q || 1)) * dt * 0.05;
          vz += (b / (q || 1)) * 0.014;
        }
      }
    w.x += w.vx * dt;
    w.z += vz * dt;
    w.yaw += w.spin * dt;
  }
  for (let i = wishes.length; i--;) if (wishes[i].life <= 0) wishes.splice(i, 1);
}
