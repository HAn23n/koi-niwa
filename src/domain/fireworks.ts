/** A short show of fireworks above the far bank. Only the shells are simulated; their sparks are drawn from age. */
import { found } from '@/domain/book';
import { fromPlayer, heardAt } from '@/domain/camera';
import { orbit } from '@/domain/garden/orbit';
import { place } from '@/domain/place';
import { emit } from '@/domain/events';
import { rand } from '@/shared/math';

export interface Shell {
  /** Seconds since launch; negative while waiting its turn. */
  t: number;
  x: number;
  y: number;
  z: number;
  hue: number;
  seed: number;
}

/** Seconds a shell climbs before it bursts, and how long the sparks last. */
export const RISE = 0.9;
export const BURN = 2.6;

export const shells: Shell[] = [];
let seed = 0;

export function launchFireworks() {
  if (shells.length > 3) return;
  for (let i = 0; i < 5; i++) {
    const shell = {
      t: -i * 0.75 - rand(0, 0.3),
      // Low and far, so the mirror image opens in the middle of the pond.
      x: (i % 2 ? 1 : -1) * rand(0.15, 1.15) - 0.1,
      y: rand(0.78, 1.12),
      z: rand(-4.5, -4.1),
      hue: (seed + i) % 5,
      seed: seed * 7 + i,
    };
    // On the plot: the same spread about a point 1.4 m beyond the middle of the view.
    if (place.kind === 'mine') [shell.x, shell.z] = fromPlayer(orbit.x, orbit.z, shell.x, 1.4 - 4.3 - shell.z);
    shells.push(shell);
  }
  seed++;
  found('fireworks');
}

export function stepFireworks(dt: number) {
  for (const s of shells) {
    const before = s.t;
    s.t += dt;
    if (before < RISE && s.t >= RISE) emit('boom', heardAt(s.x, s.z));
  }
  for (let i = shells.length - 1; i >= 0; i--) if (shells[i].t > RISE + BURN) shells.splice(i, 1);
}
