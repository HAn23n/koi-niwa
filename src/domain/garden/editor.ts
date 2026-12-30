/** What the player is doing to their garden: the tool, what is in the hand, the brush, the selection and the way back.
 * Every change of the garden itself goes through `setLayout`. */
import { emit } from '@/domain/events';
import { settleFish } from '@/domain/fish';
import { BRIDGE_Y, CATALOG, type ItemId } from '@/domain/garden/catalog';
import { CELL, COLS, PLOT, ROWS, emptyCells, paint } from '@/domain/garden/cells';
import { type Item, type Layout, type Turn, encodeCells, itemBox, itemCentre, itemSize } from '@/domain/garden/layout';
import { orbit } from '@/domain/garden/orbit';
import { garden, setLayout } from '@/domain/garden/plot';
import {
  type Problem,
  fixedCells,
  heldCells,
  noRoom,
  same,
  used,
  whyNot,
  withItem,
  withWater,
  withoutItem,
} from '@/domain/garden/rules';
import { clamp } from '@/shared/math';

export type Tool = 'look' | 'dig' | 'fill' | ItemId;
/** Width in metres. */
export const BRUSHES = [0.5, 1, 2] as const;
type Brush = (typeof BRUSHES)[number];
const STEPS = 50;

let brush: Brush = 1;
export const edit = {
  on: false,
  tool: 'look' as Tool,
  get brush() {
    return brush;
  },
  set brush(width: Brush) {
    brush = width;
    tell();
  },
  /** Where the pointer or the arrows are, in metres: the middle of the brush and of what is held. */
  at: [0, 0] as readonly [x: number, z: number],
  /** Follows the pointer. */
  held: null as Item | null,
  /** The item of the layout it was picked up from; not drawn in the garden layer. */
  lifted: null as Item | null,
  selected: null as Item | null,
  problem: null as Problem | null,
  /** Cells the brush went over since it was put down. */
  stroke: null as Set<number> | null,
  /** Rises when the marks on the grid change. */
  version: 0,
};

const past: Layout[] = [],
  future: Layout[] = [];
export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;

let waterBefore = '',
  /** Where the brush was last during a stroke. */
  strokeAt = edit.at,
  marked = emptyCells(),
  shown: unknown[] = [];

/** Per cell: 0 none, 1 possible, 2 not possible. */
export const marks = () => marked;

function mark() {
  const cells = emptyCells(),
    { held, tool, stroke } = edit;
  // An item on its own holds exactly the cells it needs.
  if (held) return heldCells({ water: '', items: [held] }).map((needed) => needed && (edit.problem ? 2 : 1));
  if (tool !== 'dig' && tool !== 'fill') return cells;
  const fixed = fixedCells(garden.layout),
    wet = +(tool === 'dig');
  for (const c of stroke ?? under(edit.at, edit.at))
    // Before the stroke all of the brush shows, or it could not be seen over water.
    if (!stroke || garden.cells[c] !== wet) cells[c] = fixed[c] ? 2 : 1;
  return cells;
}

/** Ends every action: lets the grid and the interface know, if there is anything new for them. */
function tell() {
  const cells = mark();
  if (cells.some((m, c) => m !== marked[c])) {
    marked = cells;
    edit.version++;
  }
  const { on, tool, selected, problem } = edit,
    now = [on, tool, brush, selected, problem, canUndo(), canRedo(), used(garden.layout)];
  if (now.every((v, i) => v === shown[i])) return;
  shown = now;
  emit('editChanged');
}

/** Drops an unfinished stroke, or puts back what is held. True when there was something. */
function emptyHand() {
  const busy = !!(edit.stroke || edit.held);
  if (edit.held && !edit.lifted) edit.tool = 'look';
  edit.stroke = edit.held = edit.lifted = edit.problem = null;
  return busy;
}

/** Makes a change that can be undone. */
function commit(next: Layout) {
  const now = garden.layout;
  if (
    next.water === now.water &&
    next.items.length === now.items.length &&
    next.items.every((item, k) => same(item, now.items[k]))
  )
    return;
  past.push(now);
  if (past.length > STEPS) past.shift();
  future.length = 0;
  setLayout(next);
}

const problemOf = (item: Item) => whyNot(garden.layout, item, edit.lifted ?? undefined);

/** An item with its middle as near to the pointer as the cells allow. */
function atPointer(id: ItemId, turn: Turn): Item {
  const [w, d] = itemSize({ id, x: 0, z: 0, turn }),
    corner = (k: 0 | 1, size: number) => Math.floor((edit.at[k] - PLOT[k]) / CELL - size / 2 + 0.5);
  return { id, x: corner(0, w), z: corner(1, d), turn };
}
const turned = (turn: Turn, by: number) => ((turn + by) % 4) as Turn;

function reset(on: boolean) {
  emptyHand();
  Object.assign(edit, { on, tool: 'look', selected: null });
  past.length = future.length = 0;
}

export function startEdit() {
  reset(true);
  waterBefore = garden.layout.water;
  tell();
}

/** Fish are spread over the ponds only now, so that digging does not chase them about. */
export function stopEdit() {
  if (!edit.on) return;
  reset(false);
  if (garden.layout.water !== waterBefore) settleFish(true);
  tell();
}

/** Takes up a tool, or puts it away when it is the one in use. A new item starts in the middle of the view. */
export function choose(tool: Tool) {
  const next = tool === edit.tool ? 'look' : tool;
  emptyHand();
  edit.tool = next;
  if (next === 'look') return tell();
  edit.selected = null;
  if (next !== 'dig' && next !== 'fill') {
    edit.problem = noRoom(garden.layout, next);
    if (edit.problem) edit.tool = 'look';
    // Nowhere yet: `aim` finds its place.
    else edit.held = { id: next, x: NaN, z: NaN, turn: 0 };
  }
  aim(orbit.x, orbit.z);
}

/** Moves what is held, or the brush, to a point in metres. */
export function aim(x: number, z: number) {
  edit.at = [x, z];
  const { held } = edit;
  if (held) {
    const next = atPointer(held.id, held.turn);
    // A bush just planted is no problem for the next one until that moves to other cells.
    if (edit.problem || !same(next, held)) {
      const turns = CATALOG[held.id].surface === 'bank' ? [0, 1, 2, 3] : [0];
      edit.held = turns.map((by) => atPointer(held.id, turned(held.turn, by))).find((item) => !problemOf(item)) ?? next;
      edit.problem = problemOf(edit.held);
    }
  }
  tell();
}

/** Turns what is held by 90°, or the selected item where it stands. */
export function turn() {
  const { held, selected } = edit;
  if (held) {
    edit.held = atPointer(held.id, turned(held.turn, 1));
    edit.problem = problemOf(edit.held);
  } else if (selected) {
    const [w, d] = itemSize(selected),
      // Rounded towards zero, so that turning back leads to the same cells.
      by = Math.trunc((w - d) / 2),
      next = { ...selected, x: selected.x + by, z: selected.z - by, turn: turned(selected.turn, 1) };
    edit.problem = whyNot(garden.layout, next, selected);
    if (!edit.problem) {
      edit.selected = next;
      commit(withItem(garden.layout, next, selected));
    }
  }
  tell();
}

/** Places what is held. Another of a new item stays in the hand while there is room for it. */
export function drop() {
  const { held, lifted } = edit;
  if (!held) return null;
  edit.problem = problemOf(held);
  if (!edit.problem) {
    // Back where it was it is a copy; the garden still has the item itself.
    edit.selected = lifted && same(held, lifted) ? lifted : held;
    if (lifted) edit.held = edit.lifted = null;
    if (!lifted || !same(held, lifted)) commit(withItem(garden.layout, held, lifted ?? undefined));
    if (!lifted && noRoom(garden.layout, held.id)) emptyHand();
  }
  tell();
  return edit.problem;
}

/** The nearest item whose box the ray goes through. */
export function itemAt({ from, way }: { from: number[]; way: number[] }) {
  let nearest = Infinity,
    found: Item | null = null;
  for (const item of garden.layout.items) {
    const { min, max } = itemBox(garden.layout, item);
    // Down to the grid, or pointing at the nearest cells of an item would miss it.
    if (min[1] < BRIDGE_Y) min[1] = 0;
    let enter = 0,
      leave = nearest;
    for (let k = 0; k < 3; k++) {
      // Never quite level with a side: a ray that runs along one would divide 0 by 0.
      const slope = way[k] || 1e-9,
        a = (min[k] - from[k]) / slope,
        b = (max[k] - from[k]) / slope;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
    }
    if (enter >= leave) continue;
    nearest = enter;
    found = item;
  }
  return found;
}

/** Selects what the ray hits, or nothing. Not while something is held: it would forget why that does not fit. */
export function select(ray: Parameters<typeof itemAt>[0]) {
  edit.problem = null;
  edit.selected = itemAt(ray);
  tell();
  return edit.selected;
}

/** Picks up the selected item. It stays in the layout until it is dropped somewhere else. */
export function lift() {
  const { selected, lifted } = edit;
  if (!selected || lifted) return;
  emptyHand();
  if (withoutItem(garden.layout, selected) === 'carries') edit.problem = 'carries';
  else {
    edit.held = edit.lifted = selected;
    edit.at = itemCentre(selected);
  }
  tell();
}

/** Takes the selected item out of the garden. */
export function remove() {
  const { selected, lifted } = edit;
  if (!selected) return null;
  const next = withoutItem(garden.layout, selected),
    problem = next === 'carries' ? next : null;
  if (next === 'carries') edit.problem = next;
  else {
    if (lifted) emptyHand();
    edit.selected = null;
    commit(next);
    // What it was in the way of may fit now.
    edit.problem = edit.held && problemOf(edit.held);
  }
  tell();
  return problem;
}

/** Moves the held or selected item, or the brush, by cells as the player sees them: -z is away from them. */
export function nudge(dx: number, dz: number) {
  if (!edit.held && edit.tool === 'look') lift();
  if (!edit.held && edit.tool === 'look') return;
  const side = Math.round(orbit.yaw / (Math.PI / 2)) & 3,
    c = [1, 0, -1, 0][side],
    s = [0, 1, 0, -1][side];
  aim(edit.at[0] + (c * dx + s * dz) * CELL, edit.at[1] + (c * dz - s * dx) * CELL);
}

type Point = typeof edit.at;
/** The cells whose middle the brush covers on its way from one point to another. */
function under(from: Point, to: Point) {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]],
    length = dx * dx + dz * dz || 1;
  return Array.from({ length: COLS * ROWS }, (_, c) => c).filter((c) => {
    const x = PLOT[0] + ((c % COLS) + 0.5) * CELL - from[0],
      z = PLOT[1] + (((c / COLS) | 0) + 0.5) * CELL - from[1],
      t = clamp((x * dx + z * dz) / length, 0, 1);
    return Math.hypot(x - t * dx, z - t * dz) <= brush / 2;
  });
}

/** Puts the brush down, or draws it on to a point in metres. Nothing is dug or filled before `endPaint`. */
export function paintTo(x: number, z: number) {
  if (edit.tool !== 'dig' && edit.tool !== 'fill') return;
  edit.at = [x, z];
  if (!edit.stroke) {
    edit.stroke = new Set();
    edit.problem = null;
    strokeAt = edit.at;
  }
  for (const c of under(strokeAt, edit.at)) edit.stroke.add(c);
  strokeAt = edit.at;
  tell();
}

export function endPaint() {
  if (!edit.stroke) return null;
  const next = withWater(garden.layout, edit.stroke, edit.tool === 'dig' ? 1 : 0);
  edit.stroke = null;
  if (next === 'noPond') edit.problem = next;
  else commit(next);
  tell();
  return edit.problem;
}

function step(from: Layout[], to: Layout[]) {
  const next = from.pop();
  if (!next) return;
  to.push(garden.layout);
  edit.selected = next.items.find((item) => same(item, edit.selected ?? undefined)) ?? null;
  setLayout(next);
}

/** With something in the hand it only puts that back. */
export function undo() {
  if (!emptyHand()) step(past, future);
  tell();
}

export function redo() {
  emptyHand();
  step(future, past);
  tell();
}

/** One round pond in the middle, and nothing else. */
export function startEmpty() {
  const cells = emptyCells();
  paint(cells, PLOT[0] + PLOT[2] / 2, PLOT[1] + PLOT[3] / 2, 1.2, 1);
  emptyHand();
  edit.selected = null;
  commit({ water: encodeCells(cells), items: [] });
  tell();
}

/** Puts away what is held, then the tool, then the selection. False when nothing was left. */
export function cancel() {
  const left = !!edit.held || !!edit.stroke || edit.tool !== 'look' || !!edit.selected;
  if (!emptyHand()) {
    if (edit.tool === 'look') edit.selected = null;
    edit.tool = 'look';
  }
  tell();
  return left;
}
