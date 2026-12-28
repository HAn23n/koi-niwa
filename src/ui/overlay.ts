/**
 * Labels that follow things in the pond: fish names, wishes, and hearts from the cat. They move every frame, so they
 * are placed directly instead of through React.
 */
import { fish } from '@/domain/fish';
import { cam, viewport, worldToScreen } from '@/domain/camera';
import { onDeck } from '@/domain/pond';
import { pets } from '@/domain/pets';
import { wishes } from '@/domain/wishes';
import { app } from '@/app/state';
import { on } from '@/domain/events';
import { clamp } from '@/shared/math';

const WISH_SLOTS = 6;
const HEART_MS = 1700;
const HEART =
  '<svg viewBox="0 0 24 24"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.5A4.8 4.8 0 0 1 12 6.8a4.8 4.8 0 0 1 9.5 1.7c0 3.5-2.500 7-9.500 12Z"/></svg>';

export function createOverlay(canvas: HTMLCanvasElement) {
  const layer = document.createElement('div');
  layer.className = 'overlay';
  layer.setAttribute('aria-hidden', 'true');
  canvas.after(layer);
  const label = (className: string) => {
    const e = document.createElement('div');
    e.className = className;
    layer.append(e);
    return e;
  };
  const names = pets.map(() => label('tag'));
  const notes = Array.from({ length: WISH_SLOTS }, () => label('tag wish'));
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const place = (e: HTMLElement, text: string | null, x: number, y: number, lift: string) => {
    e.classList.toggle('on', text !== null);
    if (text === null) return;
    if (e.textContent !== text) e.textContent = text;
    e.style.transform = `translate(${x | 0}px, ${y | 0}px) translate(-50%, ${lift})`;
  };

  const offHearts = on('hearts', (at) => {
    for (let i = 0; i < 3; i++)
      later(() => {
        const [x, y] = worldToScreen(at[0], at[1], at[2]),
          heart = label('heart');
        heart.innerHTML = HEART;
        heart.style.left = `${x + (i - 1) * 15}px`;
        heart.style.top = `${y - 10}px`;
        later(() => heart.remove(), HEART_MS);
      }, i * 230);
  });

  return {
    frame() {
      notes.forEach((e, slot) => {
        const w = wishes.find((q) => q.slot === slot);
        if (!w || w.show <= 0) {
          place(e, null, 0, 0, '');
          return;
        }
        const [x, y] = worldToScreen(w.x, 0.26, w.z);
        place(e, w.t, clamp(x, 80, viewport.w - 80), y, '-100%');
      });
      const open = app.get().tab === 'fish';
      names.forEach((e, id) => {
        const f = open && pets[id].name ? fish.find((q) => q.id === id) : undefined;
        if (!f) {
          place(e, null, 0, 0, '');
          return;
        }
        const [x, y] = worldToScreen(f.sx[5], cam.mode === 'under' ? f.y + 0.05 : 0, f.sz[5]);
        const visible = x > 10 && x < viewport.w - 10 && y > 10 && y < viewport.h - 10 && !onDeck(f.sx[5], f.sz[5]);
        place(e, visible ? pets[id].name : null, x, y, '-34px');
      });
    },
    dispose() {
      offHearts();
      timers.forEach(clearTimeout);
      layer.remove();
    },
  };
}
