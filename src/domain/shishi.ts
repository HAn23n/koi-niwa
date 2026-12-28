/** Shishi-odoshi: the bamboo tube fills, tips into the pond and knocks back. */
import { SHISHI } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { ripple } from '@/domain/world';
import { emit } from '@/domain/events';
import { clamp, rand } from '@/shared/math';

/* ph: 0 filling, 1 tipping, 2 pouring, 3 swinging back */
export const shishi = { t: 3, ph: 0, a: 0.36, v: 0 };

export function stepShi(dt: number) {
  if (!settings.shishi) return;
  const f = shishi;
  f.t -= dt;
  if (f.ph === 0) {
    f.a += (0.36 - 0.12 * clamp(1 - f.t / 7, 0, 1) - f.a) * Math.min(1, dt * 6);
    if (f.t < 0) {
      f.ph = 1;
      f.v = 0;
    }
  } else if (f.ph === 1) {
    f.v -= dt * 9;
    f.a += f.v * dt;
    if (f.a < -0.52) {
      f.a = -0.52;
      f.ph = 2;
      f.t = 1.15;
      emit('plop', SHISHI[0], 0.1);
    }
  } else if (f.ph === 2) {
    if (Math.random() < dt * 22)
      ripple(
        SHISHI[0] + rand(-0.03, 0.03),
        SHISHI[1] + 0.255 + rand(-0.03, 0.05),
        rand(0.022, 0.04),
        -rand(0.012, 0.03),
      );
    if (f.t < 0) {
      f.ph = 3;
      f.v = 0.4;
    }
  } else {
    f.v += dt * 13;
    f.a += f.v * dt;
    if (f.a > 0.36) {
      f.a = 0.36;
      if (f.v > 1) {
        f.v *= -0.22;
        emit('knock', SHISHI[0]);
      } else {
        f.ph = 0;
        f.t = rand(6.5, 9.5);
      }
    }
  }
  if (f.ph >= 1 && f.ph <= 2 && Math.random() < dt * 5) ripple(SHISHI[0], SHISHI[1] + 0.16, 0.02, -0.01);
}
