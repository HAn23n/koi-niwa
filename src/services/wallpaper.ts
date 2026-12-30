/** Renders the current scene at an exact size for use as a wallpaper. */
import { viewport } from '@/domain/camera';
import { edit } from '@/domain/garden/editor';
import { graphics, PROFILES } from '@/domain/quality';
import { gl } from '@/engine/gpu';
import { render } from '@/engine/renderer';
import { resize, resizeExact } from '@/engine/viewport';
import { IMG_H, IMG_W } from '@/shared/projection';

export const WALLPAPERS = {
  phone: [1290, 2796],
  tablet: [2048, 2732],
  pc: [2560, 1440],
  uhd: [3840, 2160],
} as const;
export type WallpaperId = keyof typeof WALLPAPERS;

export const isPortrait = (id: WallpaperId) => WALLPAPERS[id][0] < WALLPAPERS[id][1];

/** `panX` 0..1 chooses which part of the garden a portrait picture shows. Rejects when the device cannot do it. */
export async function capture(id: WallpaperId, panX: number): Promise<Blob> {
  const [w, h] = WALLPAPERS[id],
    canvas = gl.canvas as HTMLCanvasElement;
  if (gl.isContextLost()) throw new Error('The graphics context is not available');
  if (Math.max(w, h) > gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
    throw new Error('This device cannot draw a picture that large');
  const before = { panX: viewport.panX, panY: viewport.panY, graphics: { ...graphics }, building: edit.on };
  let blob: Promise<Blob | null>;
  try {
    // Drain old errors, so a failed allocation below is really ours.
    while (gl.getError() !== gl.NO_ERROR && !gl.isContextLost());
    Object.assign(graphics, PROFILES[0]);
    // The garden as it is, without the grid and what is in the hand.
    edit.on = false;
    viewport.panX = panX;
    if (w / h <= IMG_W / IMG_H) viewport.panY = 0.5;
    resizeExact(w, h);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Not enough graphics memory');
    render(true);
    // toBlob reads the canvas now and encodes later, so the size can be put back right away.
    blob = new Promise((done) => canvas.toBlob(done, 'image/png'));
  } finally {
    Object.assign(graphics, before.graphics);
    edit.on = before.building;
    viewport.panX = before.panX;
    viewport.panY = before.panY;
    resize();
    if (!gl.isContextLost()) render(true);
  }
  const result = await blob;
  if (!result) throw new Error('The picture could not be encoded');
  return result;
}
