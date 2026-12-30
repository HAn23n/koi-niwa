/** Lanterns and other ornaments. */
import { staticMesh } from '@/engine/mesh';
import { stoneLantern } from '@/scenes/decor';
import type { Models } from '@/scenes/items';

export const decorations: Models = {
  // Its foot reaches into the slope of a bank.
  stoneLantern: () => ({
    solid: staticMesh(1000, (M, I) => stoneLantern(M, I, 0, 0, 0.07)),
    leaves: null,
    petals: null,
  }),
};
