/**
 * Mouse and touch on the pond: tap, drag to look around, and rest the pointer to call fish that know you. In the
 * player's own garden two fingers, the wheel and the right button also zoom and turn, and `editInput` comes first while
 * the player builds.
 */
import { breath } from '@/domain/breath';
import { viewport } from '@/domain/camera';
import { edit } from '@/domain/garden/editor';
import { turnPlot, zoomPlot } from '@/domain/garden/orbit';
import { dragPlot, hover, hoverEnd, pan, plotPoint, tap } from '@/domain/interactions';
import { place } from '@/domain/place';
import { TAU } from '@/shared/math';
import { DRAG_START, handleEdit } from './editInput';

/** Radians per pixel of a drag with the right button, and zoom per step of the wheel. */
const TURN = 0.006,
  WHEEL = 0.0012;

export function listenToCanvas(canvas: HTMLCanvasElement, signal: AbortSignal) {
  canvas.addEventListener('pointerleave', hoverEnd, { signal });
  if (place.kind === 'mine') listenToPlot(canvas, signal);
  else listenToPond(canvas, signal);
}

function listenToPond(canvas: HTMLCanvasElement, signal: AbortSignal) {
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
}

interface Point {
  x: number;
  y: number;
}

function listenToPlot(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const held = new Map<number, Point>();
  /** What the pointers are doing. It stays a tap until one of them moves or a second one comes. In `edit` it is not for
   * the camera. */
  let mode: 'tap' | 'drag' | 'turn' | 'pair' | 'edit' = 'tap',
    from: Point = { x: 0, y: 0 },
    /** The ground under the pointer that drags. */
    grabbed: number[] | null = null,
    /** The last press was the right button on the garden. Its menu comes at the release, wherever that is. */
    turned = false;

  const point = (e: PointerEvent): Point => ({ x: e.clientX, y: e.clientY });

  /** Two fingers move, zoom and turn the garden at once. */
  const pinch = (other: Point, was: Point, now: Point) => {
    const middle = (p: Point) => [(p.x + other.x) / 2, (p.y + other.y) / 2] as const,
      ground = plotPoint(...middle(was));
    if (ground) dragPlot(ground, ...middle(now));
    const apart = (p: Point) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y)),
      angle = (p: Point) => Math.atan2(p.y - other.y, p.x - other.x),
      turned = angle(now) - angle(was);
    zoomPlot(apart(was) / apart(now));
    // The short way round.
    turnPlot(turned - TAU * Math.round(turned / TAU), true);
  };

  const release = (e: PointerEvent) => {
    if (!held.delete(e.pointerId)) return;
    // The finger that stays drags on from where it is.
    const [rest] = held.values();
    if (!rest) return;
    mode = 'drag';
    grabbed = plotPoint(rest.x, rest.y);
  };

  /** The browser took the pointer away: nothing it began may stay half done. */
  const lose = (e: PointerEvent) => {
    if (!held.has(e.pointerId)) return;
    handleEdit('cancel', e);
    release(e);
  };

  window.addEventListener('pointerdown', () => (turned = false), { signal, capture: true });
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      turned = e.button === 2;
      if (held.size > 1) return;
      const p = point(e);
      held.set(e.pointerId, p);
      canvas.setPointerCapture(e.pointerId);
      from = p;
      grabbed = plotPoint(p.x, p.y);
      if (held.size > 1) {
        mode = 'pair';
        handleEdit('cancel', e);
      } else if (e.button === 2) mode = 'turn';
      else if (e.button === 1) mode = 'drag';
      else mode = handleEdit('down', e) ? 'edit' : 'tap';
    },
    { signal },
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      const building = handleEdit('move', e);
      if (edit.on) hoverEnd();
      else if (e.pointerType === 'mouse') hover(e.clientX, e.clientY);
      const was = held.get(e.pointerId);
      if (!was) return;
      const now = point(e);
      held.set(e.pointerId, now);
      if (building || mode === 'edit') return;
      if (mode === 'pair') {
        for (const [id, other] of held) if (id !== e.pointerId) pinch(other, was, now);
      } else if (mode === 'turn') turnPlot((was.x - now.x) * TURN, true);
      else {
        if (Math.hypot(now.x - from.x, now.y - from.y) > DRAG_START) mode = 'drag';
        if (mode === 'drag' && grabbed) dragPlot(grabbed, now.x, now.y);
      }
    },
    { signal },
  );

  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (held.has(e.pointerId) && !handleEdit('up', e) && mode === 'tap' && !breath.on) tap(e.clientX, e.clientY);
      release(e);
    },
    { signal },
  );
  canvas.addEventListener('pointercancel', lose, { signal });
  canvas.addEventListener('lostpointercapture', lose, { signal });
  window.addEventListener(
    'blur',
    () => {
      for (const pointerId of held.keys()) lose(new PointerEvent('pointercancel', { pointerId }));
    },
    { signal },
  );
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomPlot(Math.exp(e.deltaY * WHEEL));
    },
    { signal, passive: false },
  );
  window.addEventListener(
    'contextmenu',
    (e) => {
      if (turned || e.target === canvas) e.preventDefault();
    },
    { signal },
  );
}
