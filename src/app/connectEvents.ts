/** Listens to the pond and updates what the interface shows and what is saved. */
import { book } from '@/domain/book';
import { breath } from '@/domain/breath';
import { pets } from '@/domain/pets';
import { settings } from '@/domain/settings';
import { forget } from '@/engine/mesh';
import { shadow } from '@/engine/shadow';
import { reloadShore } from '@/engine/water';
import { inkText } from '@/scenes/actors/lamps';
import { reshapeGround } from '@/scenes/plot';
import { saveSoon } from '@/services/storage';
import { on } from '@/domain/events';
import { publishDark } from './applySettings';
import { session } from './session';
import { app, type Toast } from './state';

const TOAST_MS = 3600;
type NewToast = Toast extends infer T ? (T extends Toast ? Omit<T, 'id'> : never) : never;

export function connectEvents() {
  let toastTimer = 0,
    toastId = 0;
  const toast = (content: NewToast) => {
    clearTimeout(toastTimer);
    app.set({ toast: { ...content, id: ++toastId } as Toast });
    toastTimer = window.setTimeout(() => app.set({ toast: null }), TOAST_MS);
  };
  const publishPets = () => app.set({ pets: pets.map((p) => ({ ...p })) });

  const off = [
    on('sunMoved', () => {
      shadow.dirty = true;
      publishDark();
      session.audio?.sync();
    }),
    on('wishInk', inkText),
    on('wishesChanged', () => forget('lamp')),
    on('gardenChanged', (water) => {
      if (water) {
        reshapeGround();
        reloadShore();
      }
      // Also has the whole garden layer drawn again.
      shadow.dirty = true;
      saveSoon();
    }),
    on('petsChanged', saveSoon),
    on('fed', publishPets),
    on('grownUp', (name) => toast({ kind: 'grownUp', name })),
    on('found', (item) => {
      app.set({ book: { ...book }, bookNew: [...app.get().bookNew, item] });
      if (settings.bookT) toast({ kind: 'found', item });
      saveSoon();
    }),
    on('breath', () => app.set({ breath: breath.on ? { phase: breath.phase, minutes: breath.minutes } : null })),
    on('calmDone', () => toast({ kind: 'calmDone' })),
    on('veil', (veil) => app.set({ veil })),
  ];
  return () => {
    clearTimeout(toastTimer);
    app.set({ toast: null, veil: false, breath: null });
    off.forEach((stop) => stop());
  };
}
