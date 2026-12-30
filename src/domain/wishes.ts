/** Paper lanterns that carry a short wish across the pond. They are never saved or sent anywhere. */
import { found } from '@/domain/book';
import { heardAt } from '@/domain/camera';
import { place } from '@/domain/place';
import { NO_ROOM, floatLamps, openWater, runsAground, swimDist } from '@/domain/pond';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, clamp, rand } from '@/shared/math';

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
  const water = place.kind === 'mine' ? openWater() : null;
  if (water && water.r < NO_ROOM) return;
  found('wish');
  if (wishes.length >= 6) wishes.shift();
  const used = wishes.map((w) => w.slot),
    slot = [0, 1, 2, 3, 4, 5].find((i) => !used.includes(i))!;
  emit('wishInk', t, slot, ci);
  /* The classic garden has a strip of water for them; the plot scatters them about its open water. */
  const somewhere = () => {
    if (!water) return [rand(-0.95, 0.12), -2.12];
    const a = rand(0, TAU),
      d = 0.6 * water.r * Math.sqrt(rand(0, 1));
    return [water.x + Math.cos(a) * d, water.z + Math.sin(a) * d];
  };
  let x = -0.4,
    z = -2.12,
    bs = -1;
  for (let i = 0; i < 14; i++) {
    const [qx, qz] = somewhere(),
      d = Math.min(
        9,
        ...wishes.map((w) => Math.hypot(w.x - qx, w.z - qz)),
        ...floatLamps().map((f) => Math.hypot(f[0] - qx, f[1] - qz)),
      );
    if (d > bs) {
      bs = d;
      x = qx;
      z = qz;
    }
  }
  wishes.push({
    t,
    slot,
    x,
    z,
    yaw: rand(-0.35, 0.35),
    spin: rand(-0.02, 0.02),
    life: rand(210, 260),
    k: 0,
    vx: rand(-0.012, 0.012),
    show: 7,
  });
  ripple(x, z, 0.09, -0.03);
  emit('chime', heardAt(x, z));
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
    for (const o of [...wishes, ...floatLamps().map((f) => ({ x: f[0], z: f[1] }))])
      if (o !== w) {
        const a = w.x - o.x,
          b = w.z - o.z,
          q = Math.hypot(a, b);
        if (q < 0.36) {
          w.vx += ((a || 0.01) / (q || 1)) * dt * 0.05;
          vz += (b / (q || 1)) * 0.014;
        }
      }
    const x = w.x + w.vx * dt,
      z = w.z + vz * dt;
    if (runsAground(w, x, z, 0.08)) w.vx = 0;
    else {
      w.x = x;
      w.z = z;
    }
    w.yaw += w.spin * dt;
  }
  for (let i = wishes.length; i--;) if (wishes[i].life <= 0) wishes.splice(i, 1);
}
