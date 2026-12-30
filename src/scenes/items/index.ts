/** The things the player can put in the garden. Each is modelled once, around the origin, and drawn as often as needed. */
import type { ItemId } from '@/domain/garden/catalog';
import type { LeafBatch, Mesh } from '@/engine/mesh';
import { decorations } from '@/scenes/items/decorations';
import { plants } from '@/scenes/items/plants';
import { stones } from '@/scenes/items/stones';

export interface ItemModel {
  solid: Mesh | null;
  leaves: LeafBatch | null;
  /** Not drawn in winter. */
  petals: LeafBatch | null;
}
/** How to build the models of some kinds. The front looks to +z, the ground is at 0. */
export type Models = Partial<Record<ItemId, () => ItemModel>>;

const BUILDERS: Models = { ...plants, ...stones, ...decorations },
  NOTHING: ItemModel = { solid: null, leaves: null, petals: null },
  models: Partial<Record<ItemId, ItemModel>> = {};

/** The model of a kind, built when it is first asked for. */
export const itemModel = (id: ItemId): ItemModel => (models[id] ??= BUILDERS[id]?.() ?? NOTHING);

/** Triangles of the model. */
export function itemWeight(id: ItemId) {
  const { solid, leaves, petals } = itemModel(id);
  return [leaves, petals].reduce((n, b) => n + (b ? (b.n * b.cnt) / 3 : 0), (solid?.cnt ?? 0) / 3);
}
