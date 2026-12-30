/** The player's garden as data: the water, the things standing in it, and where those are. */
import { BRIDGE_Y, CATALOG, type ItemId, MOST_ITEMS } from '@/domain/garden/catalog';
import { CELL, COLS, PLOT, ROWS, emptyCells, starterCells } from '@/domain/garden/cells';
import { hasPond } from '@/domain/garden/ponds';
import { whyNot } from '@/domain/garden/rules';
import { ground } from '@/domain/terrain';

export type Turn = 0 | 1 | 2 | 3;
/** x and z are the column and row of the corner with the smallest numbers, after turning. */
export interface Item {
  id: ItemId;
  x: number;
  z: number;
  turn: Turn;
}
export interface Layout {
  readonly water: string;
  readonly items: readonly Item[];
}

/** Base64, one bit per cell. */
export function encodeCells(cells: Uint8Array) {
  const bytes = new Uint8Array(cells.length / 8);
  cells.forEach((wet, i) => (bytes[i >> 3] |= wet << (i & 7)));
  return btoa(String.fromCharCode(...bytes));
}

export function decodeCells(water: string) {
  let bytes: string;
  try {
    bytes = atob(water);
  } catch {
    return null;
  }
  if (bytes.length * 8 !== COLS * ROWS) return null;
  return emptyCells().map((_, i) => (bytes.charCodeAt(i >> 3) >> (i & 7)) & 1);
}

/** Columns and rows an item takes, as it is turned. */
export function itemSize({ id, turn }: Item): [w: number, d: number] {
  const [w, d] = CATALOG[id].size;
  return turn % 2 ? [d, w] : [w, d];
}

export const cellAt = (i: number, j: number) => (i >= 0 && j >= 0 && i < COLS && j < ROWS ? j * COLS + i : -1);

/** The cells under an item; -1 for those off the plot. */
export function footprint(item: Item) {
  const [w, d] = itemSize(item);
  return Array.from({ length: w * d }, (_, k) => cellAt(item.x + (k % w), item.z + ((k / w) | 0)));
}

export function itemCentre(item: Item): [x: number, z: number] {
  const [w, d] = itemSize(item);
  return [PLOT[0] + (item.x + w / 2) * CELL, PLOT[1] + (item.z + d / 2) * CELL];
}

export const isBridge = (item: Item) => CATALOG[item.id].surface === 'bridge';

/** The bridge that something on these cells stands on: every one of them is part of it. */
export function bridgeUnder(items: readonly Item[], cells: number[]) {
  return items.find((b) => {
    if (!isBridge(b)) return false;
    const deck = footprint(b);
    return cells.every((c) => deck.includes(c));
  });
}

/** Height an item stands at. */
export function itemY(layout: Layout, item: Item) {
  if (isBridge(item)) return 0;
  const cells = footprint(item);
  if (CATALOG[item.id].onBridge && bridgeUnder(layout.items, cells)) return BRIDGE_Y;
  const wet = decodeCells(layout.water)!;
  // The bed of a pond lies far below the surface; what stands in water stands at its level.
  if (cells.some((c) => wet[c])) return 0;
  return Math.max(0.01, ground(...itemCentre(item)));
}

export function itemBox(layout: Layout, item: Item) {
  const [w, d] = itemSize(item),
    [x, z] = itemCentre(item),
    y = itemY(layout, item);
  return {
    min: [x - (w * CELL) / 2, y, z - (d * CELL) / 2],
    max: [x + (w * CELL) / 2, y + CATALOG[item.id].height, z + (d * CELL) / 2],
  };
}

function parseItem(raw: unknown): Item | null {
  const { id, x, z, turn } = (raw ?? {}) as Record<string, unknown>;
  if (typeof id !== 'string' || !Object.hasOwn(CATALOG, id)) return null;
  if (!Number.isInteger(x) || !Number.isInteger(z) || ![0, 1, 2, 3].includes(turn as number)) return null;
  return { id, x, z, turn } as Item;
}

/** Reads a saved garden, dropping only what breaks the rules. Null when it is no layout at all. */
export function parseLayout(raw: unknown): Layout | null {
  const { water, items } = (raw ?? {}) as Record<string, unknown>;
  if (typeof water !== 'string' || !Array.isArray(items)) return null;
  let cells = decodeCells(water);
  // The outermost cells are always land.
  cells?.forEach((_, i) => {
    const c = i % COLS,
      r = (i / COLS) | 0;
    if (!c || !r || c === COLS - 1 || r === ROWS - 1) cells![i] = 0;
  });
  if (!cells || !hasPond(cells)) cells = starterCells();
  const kept: Item[] = [],
    layout = { water: encodeCells(cells), items: kept },
    read = items.map(parseItem).filter((i) => i !== null);
  // Bridges first: other things may stand on them.
  for (const item of [...read.filter(isBridge), ...read.filter((i) => !isBridge(i))]) {
    if (kept.length >= MOST_ITEMS) break;
    const problem = whyNot(layout, item);
    // A smaller budget in the future must not delete what the player has.
    if (!problem || problem === 'full') kept.push(item);
  }
  return layout;
}
