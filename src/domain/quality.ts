/** How much the graphics card is asked to do. */
import { type Settings, settings } from '@/domain/settings';

/**
 * How often the still garden is drawn again so its leaves sway: every frame, or spread over several frames and
 * blended, which looks almost the same for a fraction of the work.
 */
export type Sway = 'full' | 'smooth' | 'saver';

export interface Graphics {
  /** Canvas pixels per CSS pixel, before the budget. */
  density: number;
  /** May draw more pixels than the screen has, for extra smooth edges. */
  supersample?: boolean;
  /** Most pixels drawn per frame. */
  pixels: number;
  /** Samples per pixel for smooth edges; 0 turns that off. */
  msaa: number;
  /** Share of leaves drawn. The rest are made up for by growing the others. */
  leaves: number;
  /** Share of petals and snowflakes in the air. */
  petals: number;
  /** Soft shadow edges, and the second layer of floating petals. */
  soft: boolean;
  sway: Sway;
  /** Layers of cat fur. */
  fur: number;
}

/** What "automatic" steps through, best first, as the device shows what it can manage. */
export const PROFILES: readonly Graphics[] = [
  { density: 2, pixels: 2.6e6, msaa: 4, leaves: 1, petals: 1, soft: true, sway: 'smooth', fur: 12 },
  { density: 1.75, pixels: 1.3e6, msaa: 4, leaves: 0.5, petals: 0.5, soft: false, sway: 'smooth', fur: 6 },
  { density: 1.4, pixels: 0.72e6, msaa: 2, leaves: 0.32, petals: 0.32, soft: false, sway: 'saver', fur: 4 },
];
const SHARP: Graphics = { ...PROFILES[0], pixels: 5.2e6, fur: 16 };
/** Enough for a 4K screen. Beyond it the buffers alone fill a small card's memory. */
export const MAX_PIXELS = 8.3e6;

export const quality = {
  /** Which profile "automatic" uses on this device. */
  auto: 0,
  /** Lowered while frames arrive late. */
  scale: 1,
};
/** The profile in use. */
export const graphics: Graphics = { ...PROFILES[0] };

const custom = (s: Settings, screenDensity: number): Graphics => ({
  density: screenDensity * s.gScale,
  supersample: true,
  // Eight samples cost twice the memory of four, so they get half the pixels.
  pixels: s.gMsaa === '8' ? MAX_PIXELS / 2 : MAX_PIXELS,
  msaa: Number(s.gMsaa),
  leaves: s.gLeaves,
  petals: Math.max(0.3, s.gLeaves),
  soft: s.gSoft,
  sway: s.gSway,
  fur: s.gFur,
});

/** Picks the profile the settings ask for. `screenDensity` is the screen's own pixels per CSS pixel. */
export function pickGraphics(screenDensity: number) {
  const { quality: choice } = settings;
  Object.assign(
    graphics,
    { supersample: false },
    choice === 'custom'
      ? custom(settings, screenDensity)
      : choice === 'eco'
        ? PROFILES[2]
        : choice === 'sharp'
          ? SHARP
          : PROFILES[quality.auto],
  );
}

/** The current profile written as custom settings, so fine-tuning starts from what is on screen. */
export function asCustom(canvasDensity: number, screenDensity: number): Partial<Settings> {
  const g = graphics,
    scale = Math.round((canvasDensity / screenDensity) * 20) / 20;
  return {
    quality: 'custom',
    gScale: Math.min(1.5, Math.max(0.5, scale)),
    gMsaa: String(g.msaa) as Settings['gMsaa'],
    gLeaves: Math.max(0.3, g.leaves),
    gSoft: g.soft,
    gSway: g.sway,
    gFur: g.fur,
  };
}
