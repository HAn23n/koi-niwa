/** Canvas size and the off-screen buffers that follow it. */
import { updateRect, viewport } from '@/domain/camera';
import { TIERS, quality } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { type Target, gl, register, target } from '@/engine/gpu';

export const targets = { fish: null! as Target, shade: null! as Target, top: null! as Target, refl: null! as Target };

function freeTargets() {
  for (const key of ['fish', 'shade', 'top', 'refl'] as const) {
    targets[key]?.free();
    targets[key] = null!;
  }
}

/** After a context loss the old handles belong to nobody; deleting them would only raise errors. */
export function forgetTargets() {
  targets.fish = targets.shade = targets.top = targets.refl = null!;
}

/** Buffers are sized by `resize`, so there is nothing to create here, only to free. */
register({ create() {}, destroy: freeTargets });

function makeTargets(w: number, h: number, samples: number, reflectionSamples = samples) {
  freeTargets();
  targets.refl = target(Math.max(2, (w / 2) | 0), Math.max(2, (h / 2) | 0), reflectionSamples);
  targets.fish = target(w, h, samples);
  targets.top = target(w, h, samples);
  targets.shade = target(Math.max(2, (w / 10) | 0), Math.max(2, (h / 10) | 0));
}

/** Fits the canvas to the window, within the pixel budget of the current quality tier. */
export function resize() {
  const canvas = gl.canvas as HTMLCanvasElement,
    tier = TIERS[quality.tier];
  viewport.w = canvas.clientWidth || 1;
  viewport.h = canvas.clientHeight || 1;
  const budget = Math.sqrt((settings.quality === 'sharp' ? 4.4e6 : tier.px) / (viewport.w * viewport.h));
  const scale = Math.min(Math.min(devicePixelRatio || 1, tier.dpr) * quality.scale, budget);
  canvas.width = Math.max(2, (viewport.w * scale) | 0);
  canvas.height = Math.max(2, (viewport.h * scale) | 0);
  makeTargets(canvas.width, canvas.height, tier.ms);
  updateRect();
}

/** Exact pixel size for a wallpaper, whatever the window is. Call `resize` afterwards. */
export function resizeExact(w: number, h: number) {
  const canvas = gl.canvas as HTMLCanvasElement;
  viewport.w = canvas.width = w;
  viewport.h = canvas.height = h;
  makeTargets(w, h, w * h > 5e6 || quality.tier ? 2 : 4, TIERS[quality.tier].ms);
  updateRect();
}
