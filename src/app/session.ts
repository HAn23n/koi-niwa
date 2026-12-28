/** The parts of a running pond that the actions need. Empty until the pond has started and after it stops. */
import type { Audio } from '@/services/audio/audio';

export const session: { audio: Audio | null; refreshWeather: (() => void) | null } = {
  audio: null,
  refreshWeather: null,
};
