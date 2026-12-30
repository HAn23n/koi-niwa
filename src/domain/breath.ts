/** Relax mode: breathe in 4 s, hold 2 s, out 6 s, for three minutes. */
import { found } from '@/domain/book';
import { cam } from '@/domain/camera';
import { emit } from '@/domain/events';
import { moveOrbit } from '@/domain/garden/orbit';
import { place } from '@/domain/place';
import { openWater } from '@/domain/pond';

export type BreathPhase = 'ready' | 'in' | 'hold' | 'out';
export const breath = { on: false, t: 0, a: 0, r: 0.2, phase: 'ready' as BreathPhase, minutes: 3 };

/** Where the ring is on the water and how wide: x, z, radius, strength. */
export function breathU() {
  if (place.kind === 'mine') {
    // Smaller in a pond that cannot hold its widest.
    const { x, z, r } = openWater();
    return [x, z, breath.r * Math.min(1, Math.max(r, 0.25) / 0.73), breath.a];
  }
  return [cam.mode === 'low' ? -0.42 : -0.3, cam.mode === 'low' ? -3.05 : -2.72, breath.r, breath.a];
}

export function breathStart() {
  Object.assign(breath, { on: true, t: -2.5, phase: 'ready', minutes: 3 });
  emit('breath');
  // The player may be looking elsewhere in their garden.
  if (place.kind === 'mine') moveOrbit(openWater().x, openWater().z);
}

export function breathStop(done = false) {
  if (!breath.on) return;
  breath.on = false;
  emit('breath');
  if (done) {
    emit('chime', 0);
    found('calm');
    emit('calmDone');
  }
}

export function stepBreath(dt: number) {
  const b = breath;
  b.a += ((b.on && b.t > -0.6 ? 1 : 0) - b.a) * Math.min(1, dt * 1.8);
  if (!b.on) return;
  b.t += dt;
  if (b.t < 0) return;
  if (b.t >= 180) {
    breathStop(true);
    return;
  }
  const q = b.t % 12,
    ease = (k: number) => k * k * (3 - 2 * k),
    k = q < 4 ? ease(q / 4) : q < 6 ? 1 : 1 - ease((q - 6) / 6);
  b.r = 0.17 + 0.56 * k;
  const phase: BreathPhase = q < 4 ? 'in' : q < 6 ? 'hold' : 'out',
    minutes = Math.ceil((180 - b.t) / 60);
  if (phase !== b.phase || minutes !== b.minutes) {
    b.phase = phase;
    b.minutes = minutes;
    emit('breath');
  }
}
