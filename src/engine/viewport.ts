/** Canvas size and the off-screen buffers that follow it. */
import { updateRect, viewport } from '@/domain/camera';
import { place } from '@/domain/place';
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
  /** The finished picture, before it is stretched over the canvas. The full size has none: it draws there at once. */
  page: Target | null;
}
/** The buffers in use: one of `sets`. */
export const targets = {} as Targets;
/** The full size first, then smaller ones for the moments when the plot's camera moves: near, and far out. */
let sets: Targets[] = [];
const SMALLER = [0.45, 0.36];
/** Which of the sets is in use. */
export let detail = 0;
/** Nothing has been drawn in the buffers yet. */
export let fresh = true;
export function setDetail(n: number) {
  detail = n;
  fresh = false;
  Object.assign(targets, sets[n]);
}
/** The garden and its reflection at full size, also while a smaller set is in use. */
export const sharpLayers = () => [sets[0].garden, sets[0].mirror];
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

function makeSet(w: number, h: number, samples: number, small: boolean): Targets {
  const half = [Math.max(2, (w / 2) | 0), Math.max(2, (h / 2) | 0)] as const;
  return {
    fish: own(target(w, h, samples)),
    top: own(target(w, h, samples)),
    refl: own(target(...half, samples)),
    shade: own(target(Math.max(2, (w / 10) | 0), Math.max(2, (h / 10) | 0))),
    garden: own(createLayer(0, w, h, samples)),
    mirror: own(createLayer(2, ...half, samples)),
    page: small ? own(target(w, h)) : null,
  };
}

function makeTargets(w: number, h: number, samples: number, scales: number[] = []) {
  freeTargets();
  sets = [1, ...scales].map((k) =>
    makeSet(Math.max(2, (w * k) | 0), Math.max(2, (h * k) | 0), k < 1 ? Math.min(2, samples) : samples, k < 1),
  );
  setDetail(0);
  fresh = true;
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
  makeTargets(canvas.width, canvas.height, graphics.msaa, place.kind === 'mine' ? SMALLER : []);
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
