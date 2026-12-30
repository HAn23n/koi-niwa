/** What may be placed, taken away, dug and filled, and why not. */
import { BUDGET, CATALOG, type ItemId, MOST_ITEMS } from '@/domain/garden/catalog';
import { COLS, ROWS } from '@/domain/garden/cells';
import {
  type Item,
  type Layout,
  bridgeUnder,
  cellAt,
  decodeCells,
  encodeCells,
  footprint,
  isBridge,
  itemSize,
} from '@/domain/garden/layout';
import { hasPond } from '@/domain/garden/ponds';

export type Problem =
  | 'outside'
  | 'taken'
  | 'needsLand'
  | 'needsWater'
  | 'needsBank'
  | 'needsCrossing'
  | 'tooMany'
  | 'full'
  | 'carries'
  | 'noPond';

/** No two things that fit the rules are equal, so a copy stands for the original. */
export const same = (a: Item, b?: Item) => !!b && a.id === b.id && a.x === b.x && a.z === b.z && a.turn === b.turn;

const overlaps = (a: Item, cells: number[]) => footprint(a).some((c) => cells.includes(c));

/** Whether something stands on this bridge. */
const carries = (layout: Layout, bridge: Item) =>
  isBridge(bridge) && layout.items.some((i) => !isBridge(i) && overlaps(i, footprint(bridge)));

/** The row of cells touching the front of an item: +z, +x, -z, -x as it turns. */
function front(item: Item) {
  const [w, d] = itemSize(item),
    { x, z, turn } = item;
  return Array.from({ length: turn % 2 ? d : w }, (_, k) =>
    turn % 2 ? cellAt(turn === 1 ? x + w : x - 1, z + k) : cellAt(x + k, turn === 0 ? z + d : z - 1),
  );
}

/** Whether the surface below allows the item. */
function surfaceProblem(wet: Uint8Array, item: Item, cells: number[]): Problem | null {
  const dry = (c: number) => !wet[c];
  switch (CATALOG[item.id].surface) {
    case 'land':
      return cells.every(dry) ? null : 'needsLand';
    case 'water':
      return cells.some(dry) ? 'needsWater' : null;
    case 'bank':
      return cells.every(dry) && front(item).every((c) => wet[c]) ? null : 'needsBank';
    case 'bridge': {
      const [w] = itemSize(item),
        // Row by row, or column by column when it is turned.
        row = (c: number) => (item.turn % 2 ? (c % COLS) - item.x : ((c / COLS) | 0) - item.z),
        last = (item.turn % 2 ? w : cells.length / w) - 1,
        landed = [0, last].some((end) => cells.filter((c) => row(c) === end).every(dry));
      return landed && !cells.every(dry) ? null : 'needsCrossing';
    }
    default:
      return null;
  }
}

/** Whether the garden has had enough, wherever one more of these would stand. */
export function noRoom(layout: Layout, id: ItemId): Problem | null {
  const { max, weight } = CATALOG[id];
  if (max && layout.items.filter((i) => max.of.includes(i.id)).length >= max.count) return 'tooMany';
  return layout.items.length >= MOST_ITEMS || used(layout) + weight > BUDGET ? 'full' : null;
}

/** Why an item cannot be placed, or null when it can. `moving` is the one it replaces. */
export function whyNot(layout: Layout, item: Item, moving?: Item): Problem | null {
  if (moving && carries(layout, moving)) return 'carries';
  const cells = footprint(item);
  if (cells.includes(-1)) return 'outside';
  const others = layout.items.filter((i) => !same(i, moving)),
    deck = CATALOG[item.id].onBridge ? bridgeUnder(others, cells) : undefined;
  if (others.some((i) => i !== deck && overlaps(i, cells))) return 'taken';
  if (!deck) {
    const problem = surfaceProblem(decodeCells(layout.water)!, item, cells);
    if (problem) return problem;
  }
  return moving ? null : noRoom(layout, item.id);
}

/** The layout with an item added, or moved. The new one always goes last. */
export const withItem = (layout: Layout, item: Item, moving?: Item): Layout => ({
  water: layout.water,
  items: [...layout.items.filter((i) => !same(i, moving)), item],
});

export const withoutItem = (layout: Layout, item: Item): Layout | 'carries' =>
  carries(layout, item) ? 'carries' : { water: layout.water, items: layout.items.filter((i) => !same(i, item)) };

/** 1 = an item stands on the cell or needs it as it is. */
export function heldCells(layout: Layout) {
  const held = new Uint8Array(COLS * ROWS);
  for (const item of layout.items)
    for (const c of [...footprint(item), ...(CATALOG[item.id].surface === 'bank' ? front(item) : [])]) held[c] = 1;
  return held;
}

/** 1 = the cell can be neither dug nor filled: it is held, or one of the outermost, which stay land. */
export function fixedCells(layout: Layout) {
  return heldCells(layout).map((held, c) => {
    const i = c % COLS,
      j = (c / COLS) | 0;
    return held || +(!i || !j || i === COLS - 1 || j === ROWS - 1);
  });
}

/** Digs (1) or fills (0) the cells that are free to change. */
export function withWater(layout: Layout, cells: Iterable<number>, value: 0 | 1): Layout | 'noPond' {
  const wet = decodeCells(layout.water)!,
    fixed = fixedCells(layout);
  for (const c of cells) if (!fixed[c]) wet[c] = value;
  return hasPond(wet) ? { water: encodeCells(wet), items: layout.items } : 'noPond';
}

/** Triangles of everything placed. */
export const used = (layout: Layout) => layout.items.reduce((n, i) => n + CATALOG[i.id].weight, 0);
