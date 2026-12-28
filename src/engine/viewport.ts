/** Canvas size and the off-screen buffers that follow it. */
import { updateRect, viewport } from '@/domain/camera';
import { graphics, quality } from '@/domain/quality';
import { type Target, gl, register, target } from '@/engine/gpu';
import { type Layer, createLayer, restartLayers } from '@/engine/layers';

interface Targets {
  fish: Target;
  shade: Target;
  top: Target;
  refl: Target;
  /** The still garden and its reflection. */
  garden: Layer;
  mirror: Layer;
}
export const targets = {} as Targets;
let owned: { free(): void }[] = [];

const own = <T extends { free(): void }>(thing: T): T => {
  owned.push(thing);
  return thing;
};

/** After a context loss the old handles belong to nobody; deleting them would only raise errors. */
export function forgetTargets() {
  owned = [];
}

/** Buffers are sized by `resize`, so there is nothing to create here, only to free. */
const freeTargets = () => {
  for (const thing of owned) thing.free();
  owned = [];
};
register({ create() {}, destroy: freeTargets });

function makeTargets(w: number, h: number, samples: number) {
  freeTargets();
  const half = [Math.max(2, (w / 2) | 0), Math.max(2, (h / 2) | 0)] as const;
  targets.fish = own(target(w, h, samples));
  targets.top = own(target(w, h, samples));
  targets.refl = own(target(...half, samples));
  targets.shade = own(target(Math.max(2, (w / 10) | 0), Math.max(2, (h / 10) | 0)));
  targets.garden = own(createLayer(0, w, h, samples));
  targets.mirror = own(createLayer(2, ...half, samples));
  restartLayers();
}

/** Fits the canvas to the window, within the pixel budget of the graphics profile. */
export function resize() {
  const canvas = gl.canvas as HTMLCanvasElement;
  viewport.w = canvas.clientWidth || 1;
  viewport.h = canvas.clientHeight || 1;
  // Fine-tuned graphics may draw more pixels than the screen has; the other profiles never do.
  const density = Math.min(graphics.density, graphics.supersample ? 4 : devicePixelRatio || 1),
    budget = Math.sqrt(graphics.pixels / (viewport.w * viewport.h)),
    scale = Math.min(density, budget) * quality.scale;
  canvas.width = Math.max(2, (viewport.w * scale) | 0);
  canvas.height = Math.max(2, (viewport.h * scale) | 0);
  makeTargets(canvas.width, canvas.height, graphics.msaa);
  updateRect();
}

/** Exact pixel size for a wallpaper, whatever the window is. Call `resize` afterwards. */
export function resizeExact(w: number, h: number) {
  const canvas = gl.canvas as HTMLCanvasElement;
  viewport.w = canvas.width = w;
  viewport.h = canvas.height = h;
  makeTargets(w, h, w * h > 5e6 ? 2 : 4);
  updateRect();
}
