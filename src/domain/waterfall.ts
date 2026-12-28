/** The small waterfall on the left bank: where it stands and the splashes it makes. */
import { settings } from '@/domain/settings';
import { ripple } from '@/domain/world';
import { rand } from '@/shared/math';
import { toWorld } from '@/shared/projection';

/** The foot of the fall, just inside the water, and the way it pours: into the pond and a little towards us. */
export const FALL = toWorld(236, 520);
export const FALL_DIR = [0.78, 0.626];

let next = 0;

export function stepWaterfall(dt: number) {
  if (!settings.waterfall) return;
  next -= dt;
  if (next > 0) return;
  next = rand(0.07, 0.14);
  ripple(FALL[0] + rand(0.03, 0.13), FALL[1] + rand(0, 0.14), rand(0.018, 0.03), -rand(0.005, 0.011));
}
