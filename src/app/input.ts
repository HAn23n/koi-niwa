/** Mouse and touch on the pond: tap, drag to look around, and rest the pointer to call fish that know you. */
import { breath } from '@/domain/breath';
import { viewport } from '@/domain/camera';
import { hover, hoverEnd, pan, tap } from '@/domain/interactions';

const DRAG_START = 9;

export function listenToCanvas(canvas: HTMLCanvasElement, signal: AbortSignal) {
  let press: { x: number; y: number; panX: number; panY: number; dragging: boolean } | null = null;

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return;
      press = { x: e.clientX, y: e.clientY, panX: viewport.panX, panY: viewport.panY, dragging: false };
      canvas.setPointerCapture(e.pointerId);
    },
    { signal },
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') hover(e.clientX, e.clientY);
      if (!press || !e.isPrimary) return;
      const dx = e.clientX - press.x,
        dy = e.clientY - press.y;
      if (Math.hypot(dx, dy) > DRAG_START) press.dragging = true;
      if (press.dragging) pan(press.panX, press.panY, dx, dy);
    },
    { signal },
  );

  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!e.isPrimary) return;
      if (press && !press.dragging && !breath.on) tap(e.clientX, e.clientY);
      press = null;
    },
    { signal },
  );
  canvas.addEventListener(
    'pointercancel',
    () => {
      press = null;
    },
    { signal },
  );
  canvas.addEventListener('pointerleave', hoverEnd, { signal });
}
