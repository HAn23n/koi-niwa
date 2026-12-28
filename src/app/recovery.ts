/**
 * What happens when the browser takes the graphics context away: a driver crash, too many tabs, or a phone waking up.
 *
 * First the pond rebuilds itself. If it keeps happening, the drawing load is probably the cause, so quality drops a
 * tier. If that does not help either, or the context never returns, the player gets a reload button.
 */
import { pickGraphics, PROFILES, quality } from '@/domain/quality';
import { createResources, markLost } from '@/engine/gpu';
import { render } from '@/engine/renderer';
import { forgetTargets, resize } from '@/engine/viewport';
import { flushSave, saveTier } from '@/services/storage';
import type { Loop } from './loop';
import { app } from './state';

export const RECOVERY = { waitMs: 8000, windowMs: 3 * 60_000, maxLosses: 4 };

export function guardContext(canvas: HTMLCanvasElement, loop: Loop, signal: AbortSignal) {
  let losses: number[] = [],
    timer = 0;

  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      // Without this the browser never gives the context back.
      e.preventDefault();
      loop.stop();
      markLost();
      forgetTargets();
      flushSave();
      const now = performance.now();
      losses = [...losses.filter((t) => now - t < RECOVERY.windowMs), now];
      if (losses.length >= RECOVERY.maxLosses) {
        app.set({ status: 'lost' });
        return;
      }
      app.set({ status: 'recovering' });
      clearTimeout(timer);
      timer = window.setTimeout(() => app.set({ status: 'lost' }), RECOVERY.waitMs);
    },
    { signal },
  );

  canvas.addEventListener(
    'webglcontextrestored',
    async () => {
      clearTimeout(timer);
      if (losses.length >= RECOVERY.maxLosses) return;
      if (losses.length >= 2 && quality.auto < PROFILES.length - 1) {
        saveTier(++quality.auto);
        pickGraphics(devicePixelRatio);
      }
      try {
        // False means the context was lost again meanwhile; that event starts its own recovery.
        if (!(await createResources(signal)) || signal.aborted) return;
        resize();
        render(true);
        app.set({ status: 'ready' });
        loop.start();
      } catch (error) {
        if (signal.aborted) return;
        console.error(error);
        app.set({ status: 'lost' });
      }
    },
    { signal },
  );

  return () => clearTimeout(timer);
}
