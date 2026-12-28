/**
 * Drawing tiers: 0 desktop, 1 phone, 2 saver. Lower tiers draw fewer but larger leaves, so the shrubs stay
 * equally dense, and refresh the still parts of the scene every other frame.
 */
import { settings } from '@/domain/settings';

export const TIERS = [
  { leaf: 1, ms: 4, top: 1, refl: 1, px: 2.6e6, dpr: 2, pet: 1 },
  { leaf: 0.5, ms: 2, top: 2, refl: 4, px: 1.15e6, dpr: 1.75, pet: 0.5 },
  { leaf: 0.32, ms: 2, top: 2, refl: 4, px: 0.72e6, dpr: 1.4, pet: 0.32 },
];

export const quality = { tier: 0, auto: 0, scale: 1 };

export function pickTier() {
  quality.tier = settings.quality === 'eco' ? 2 : settings.quality === 'sharp' ? 0 : quality.auto;
}
