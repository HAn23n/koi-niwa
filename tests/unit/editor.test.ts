import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  cam,
  camHit,
  rayAt,
  screenToFrame,
  setView,
  stepCam,
  updateRect,
  viewport,
  worldToScreen,
} from '@/domain/camera';
import { on } from '@/domain/events';
import { fish, setFish } from '@/domain/fish';
import type { ItemId } from '@/domain/garden/catalog';
import { CELL, COLS, PLOT, ROWS, emptyCells, paint } from '@/domain/garden/cells';
import {
  aim,
  canRedo,
  canUndo,
  cancel,
  choose,
  drop,
  edit,
  endPaint,
  itemAt,
  lift,
  marks,
  nudge,
  paintTo,
  redo,
  remove,
  select,
  startEdit,
  startEmpty,
  stopEdit,
  turn,
  undo,
} from '@/domain/garden/editor';
import { type Item, type Layout, type Turn, encodeCells, footprint, itemCentre } from '@/domain/garden/layout';
import { moveOrbit, orbit, resetOrbit, turnPlot } from '@/domain/garden/orbit';
import { closePlot, garden, openPlot, setLayout } from '@/domain/garden/plot';
import { basinAt } from '@/domain/pond';

/** Water in columns 24..39 and rows 18..29. */
const pondCells = () => {
  const c = emptyCells();
  for (let j = 18; j < 30; j++) for (let i = 24; i < 40; i++) c[j * COLS + i] = 1;
  return c;
};
const item = (id: ItemId, x: number, z: number, turned: Turn = 0): Item => ({ id, x, z, turn: turned });
const plot = (...items: Item[]): Layout => ({ water: encodeCells(pondCells()), items });
const items = () => garden.layout.items;
/** Metres of a point given in cells. */
const metres = (i: number, j: number) => [PLOT[0] + i * CELL, PLOT[1] + j * CELL] as const;
/** Points at the middle an item would have there. */
const aimAt = (id: ItemId, x: number, z: number, turned: Turn = 0) => aim(...itemCentre(item(id, x, z, turned)));
function plant(id: ItemId, x: number, z: number) {
  if (edit.tool !== id) choose(id);
  aimAt(id, x, z);
  return drop();
}
/** Selects an item from straight above. */
function pick(i: Item) {
  const [x, z] = itemCentre(i);
  return select({ from: [x, 5, z], way: [0, -1, 0] });
}
const marked = (value: number) => [...marks().keys()].filter((c) => marks()[c] === value);
const cell = (i: number, j: number) => j * COLS + i;
const settle = () => {
  for (let i = 0; i < 300; i++) stepCam(1 / 60);
};

beforeEach(() => {
  let seed = 4711;
  vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
  openPlot(plot());
  resetOrbit();
  startEdit();
});
afterEach(() => {
  stopEdit();
  edit.brush = 1;
  setFish(0);
  closePlot();
  setView('pond', true);
  vi.restoreAllMocks();
});

it('plants several bushes in a row, and puts them away with cancel', () => {
  expect(plant('bush', 2, 2)).toBeNull();
  expect(plant('bush', 4, 2)).toBeNull();
  expect(plant('bush', 6, 2)).toBeNull();
  expect(items()).toEqual([item('bush', 2, 2), item('bush', 4, 2), item('bush', 6, 2)]);
  expect(edit).toMatchObject({ tool: 'bush', held: { id: 'bush' } });
  expect(cancel()).toBe(true);
  expect(edit).toMatchObject({ tool: 'look', held: null });
  expect(edit.selected).toEqual(item('bush', 6, 2));
  expect(cancel()).toBe(true);
  expect(edit.selected).toBeNull();
  expect(cancel()).toBe(false);
  expect(items()).toHaveLength(3);
});
it('does not call a bush that was just planted a problem, until another is dropped on it', () => {
  plant('bush', 2, 2);
  expect(edit.problem).toBeNull();
  aim(...metres(3.1, 3.1)); // still over the same cells
  expect(edit.problem).toBeNull();
  expect(drop()).toBe('taken');
  expect(edit.problem).toBe('taken');
  expect(items()).toHaveLength(1);
});
it('puts a tool away when it is chosen again', () => {
  for (const tool of ['dig', 'bush'] as const) {
    choose(tool);
    expect(edit.tool).toBe(tool);
    choose(tool);
    expect(edit).toMatchObject({ tool: 'look', held: null });
  }
});
it('puts an item away when no more of it fit in the garden', () => {
  plant('shishi', 30, 16);
  expect(items()).toEqual([item('shishi', 30, 16)]);
  expect(edit).toMatchObject({ tool: 'look', held: null, problem: null });
  choose('shishi');
  expect(edit).toMatchObject({ tool: 'look', held: null, problem: 'tooMany' });
  for (let k = 0; k < 20; k++) {
    expect(edit.held?.id).toBe(k ? 'lilyPad' : undefined);
    plant('lilyPad', 24 + (k % 8) * 2, 18 + ((k / 8) | 0) * 2);
  }
  expect(edit.held).toBeNull();
  expect(items()).toHaveLength(21);
});
it('holds a new item in the middle of the view', () => {
  moveOrbit(...metres(11, 11));
  choose('bush');
  expect(edit.held).toEqual(item('bush', 10, 10));
});

it('moves an item, and brings it back when cancelled', () => {
  const bush = item('bush', 2, 2);
  setLayout(plot(bush));
  expect(pick(bush)).toBe(bush);
  lift();
  expect(edit).toMatchObject({ held: bush, lifted: bush });
  aimAt('bush', 10, 10);
  expect(items()).toEqual([bush]);
  expect(cancel()).toBe(true);
  expect(edit).toMatchObject({ held: null, lifted: null, selected: bush });
  expect(items()).toEqual([bush]);
  lift();
  aimAt('bush', 3, 2); // half over its own old place
  expect(edit.problem).toBeNull();
  expect(drop()).toBeNull();
  expect(items()).toEqual([item('bush', 3, 2)]);
  expect(edit).toMatchObject({ tool: 'look', held: null, lifted: null, selected: item('bush', 3, 2) });
});
it('makes no step of the history when nothing changes', () => {
  const a = item('bush', 2, 2),
    b = item('bush', 6, 2);
  setLayout(plot(a, b));
  pick(a);
  lift();
  expect(drop()).toBeNull();
  expect(items()).toEqual([a, b]);
  choose('dig');
  paintTo(0, -3);
  expect(endPaint()).toBeNull();
  expect(canUndo()).toBe(false);
  startEmpty();
  undo();
  redo();
  startEmpty();
  undo();
  expect(canUndo()).toBe(false);
  expect(items()).toEqual([a, b]);
});

it('does not drop on a taken cell, and says why', () => {
  setLayout(plot(item('bush', 2, 2)));
  choose('bush');
  aimAt('bush', 3, 3);
  expect(edit.problem).toBe('taken');
  expect(marked(2)).toEqual(footprint(item('bush', 3, 3)));
  expect(marked(1)).toEqual([]);
  expect(drop()).toBe('taken');
  expect(items()).toHaveLength(1);
  expect(edit.held).toEqual(item('bush', 3, 3));
  aimAt('bush', 4, 2);
  expect(edit.problem).toBeNull();
  expect(marked(1)).toEqual(footprint(item('bush', 4, 2)));
  aim(-20, 0);
  expect(edit.problem).toBe('outside');
  expect(marked(1).concat(marked(2))).toEqual([]);
});

it('turns the bamboo towards the water by itself', () => {
  choose('shishi');
  // North, west, south and east of the pond.
  for (const at of [
    item('shishi', 30, 16),
    item('shishi', 22, 22, 1),
    item('shishi', 30, 30, 2),
    item('shishi', 40, 22, 3),
  ]) {
    aim(...itemCentre(at));
    expect(edit.held).toEqual(at);
    expect(edit.problem).toBeNull();
  }
  // Its own cells and the water in front of it.
  expect(marked(1)).toHaveLength(6 + 3);
  expect(marked(1)).toContain(cell(39, 22));
  aimAt('shishi', 5, 5);
  expect(edit.problem).toBe('needsBank');
});
it('turns the bamboo as soon as another angle fits, wherever the pointer came from', () => {
  choose('shishi');
  aim(...metres(22.1, 23.5));
  expect(edit.problem).toBe('needsBank');
  aim(...metres(22.7, 23.5)); // the same cells as it is turned now
  expect(edit.held).toEqual(item('shishi', 22, 22, 1));
  expect(edit.problem).toBeNull();
});
it('turns what is held around the pointer', () => {
  choose('hedge');
  aimAt('hedge', 10, 10);
  for (const at of [
    item('hedge', 11, 9, 1),
    item('hedge', 10, 10, 2),
    item('hedge', 11, 9, 3),
    item('hedge', 10, 10),
  ]) {
    turn();
    expect(edit.held).toEqual(at);
  }
});
it('turns a selected item where it stands, without letting it wander', () => {
  const fence = item('fence', 10, 10);
  setLayout(plot(fence, item('bush', 20, 9)));
  pick(fence);
  for (let k = 0; k < 4; k++) turn();
  expect(edit.selected).toEqual(fence);
  expect(items()).toContain(edit.selected);
  undo();
  expect(items().at(-1)).toEqual(item('fence', 11, 9, 3));
  const tight = item('fence', 18, 11);
  setLayout(plot(tight, item('bush', 19, 9)));
  pick(tight);
  turn();
  expect(edit.problem).toBe('taken');
  expect(items()).toContainEqual(tight);
});

it('paints without gaps under a fast hand', () => {
  choose('dig');
  edit.brush = 0.5;
  const from = [-7, -8],
    to = [-3.1, -4.9]; // 5 m apart
  paintTo(from[0], from[1]);
  paintTo(to[0], to[1]);
  const line = new Set<number>();
  for (let k = 0; k <= 1000; k++) {
    const x = from[0] + ((to[0] - from[0]) * k) / 1000,
      z = from[1] + ((to[1] - from[1]) * k) / 1000;
    line.add(cell(Math.floor((x - PLOT[0]) / CELL), Math.floor((z - PLOT[1]) / CELL)));
  }
  for (const c of line) expect(edit.stroke!.has(c)).toBe(true);
  expect(edit.stroke!.size).toBeLessThan(line.size * 3);
  expect(garden.cells[cell(5, 5)]).toBe(0);
  expect(endPaint()).toBeNull();
  expect(edit.stroke).toBeNull();
  for (const c of line) expect(garden.cells[c]).toBe(1);
  undo();
  expect(garden.cells).toEqual(pondCells());
});
it('paints as wide as the brush', () => {
  choose('dig');
  for (const brush of [0.5, 1, 2] as const) {
    edit.brush = brush;
    aim(...metres(10, 10));
    expect(marked(1).filter((c) => c >= cell(0, 10) && c < cell(0, 11))).toHaveLength(brush / CELL);
  }
});
it('marks what a stroke will change and what it may not', () => {
  setLayout(plot(item('bush', 22, 20)));
  choose('dig');
  aim(...metres(24, 21));
  expect(marked(1)).toContain(cell(24, 21)); // the brush itself, also over water
  paintTo(...metres(24, 21));
  expect(marked(2)).toEqual([cell(22, 20), cell(23, 20), cell(22, 21), cell(23, 21)]);
  expect(marked(1)).toEqual([cell(23, 19), cell(23, 22)]);
  endPaint();
  expect([garden.cells[cell(23, 19)], garden.cells[cell(23, 20)]]).toEqual([1, 0]);
  paintTo(...metres(0, 40));
  expect(marked(2)).toEqual([38, 39, 40, 41].map((j) => cell(0, j)));
  expect(cancel()).toBe(true); // a second finger came down
  expect(edit).toMatchObject({ stroke: null, tool: 'dig' });
  expect(garden.cells[cell(1, 40)]).toBe(0);
});
it('refuses to fill the last pond, and changes nothing', () => {
  const before = garden.layout;
  choose('fill');
  edit.brush = 2;
  paintTo(-2, -3.5);
  paintTo(2, -3.5);
  paintTo(2, -2.5);
  paintTo(-2, -2.5);
  expect(endPaint()).toBe('noPond');
  expect(edit).toMatchObject({ problem: 'noPond', stroke: null, tool: 'fill' });
  expect(garden.layout).toBe(before);
  expect(canUndo()).toBe(false);
  aim(0, 0);
  expect(edit.problem).toBe('noPond'); // time to read it
  paintTo(6, 0);
  expect(edit.problem).toBeNull();
});

it('undoes 50 steps and no more, and redoes them', () => {
  const steps = [garden.layout];
  for (let k = 0; k < 60; k++) {
    expect(plant('grass', (k % 12) * 2, ((k / 12) | 0) * 2)).toBeNull();
    steps.push(garden.layout);
  }
  cancel();
  for (let k = 0; k < 50; k++) undo();
  expect(garden.layout).toBe(steps[10]);
  expect([canUndo(), canRedo()]).toEqual([false, true]);
  undo();
  expect(garden.layout).toBe(steps[10]);
  for (let k = 0; k < 50; k++) redo();
  expect(garden.layout).toBe(steps[60]);
  expect([canUndo(), canRedo()]).toEqual([true, false]);
});
it('keeps the selected item itself when it is nudged there and back', () => {
  const bush = item('bush', 10, 10);
  setLayout(plot(bush));
  pick(bush);
  nudge(1, 0);
  nudge(-1, 0);
  expect(drop()).toBeNull();
  expect(edit.selected).toBe(items()[0]);
  expect(canUndo()).toBe(false);
});

it('finds the item under the pointer without touching the selection', () => {
  const [a, b] = [item('bush', 2, 2), item('bush', 6, 2)];
  setLayout(plot(a, b));
  pick(a);
  const [x, z] = itemCentre(b);
  expect(itemAt({ from: [x, 5, z], way: [0, -1, 0] })).toBe(b);
  expect(itemAt({ from: [x + 1, 5, z], way: [0, -1, 0] })).toBeNull();
  expect(edit.selected).toBe(a);
  // In front of it, on its own cells: the grid lies a little below the lawn.
  const front = [x, 0, z + 0.2],
    from = [x, 5, z + 6];
  expect(itemAt({ from, way: front.map((v, k) => v - from[k]) })).toBe(b);
});

it('forgets what could be redone after a new edit', () => {
  plant('bush', 2, 2);
  cancel();
  undo();
  expect(canRedo()).toBe(true);
  plant('fern', 10, 2);
  expect(canRedo()).toBe(false);
  redo();
  expect(items()).toEqual([item('fern', 10, 2)]);
});
it('undoing a moved item is one step', () => {
  const bush = item('bush', 2, 2);
  setLayout(plot(bush));
  pick(bush);
  for (let k = 0; k < 5; k++) nudge(1, 0);
  turn();
  drop();
  expect(items()).toEqual([item('bush', 7, 2, 1)]);
  undo();
  expect(items()).toEqual([bush]);
  expect(edit.selected).toBeNull(); // what was selected is gone
  expect(canUndo()).toBe(false);
});
it('puts back what is held before it undoes anything', () => {
  plant('bush', 2, 2);
  undo();
  expect(edit).toMatchObject({ held: null, tool: 'look' });
  expect(items()).toHaveLength(1);
  lift();
  nudge(1, 0);
  undo();
  expect(edit).toMatchObject({ held: null, lifted: null, selected: item('bush', 2, 2) });
  expect(items()).toEqual([item('bush', 2, 2)]);
  undo();
  expect(items()).toEqual([]);
});

it('puts back what is held before it redoes', () => {
  const bush = item('bush', 2, 2);
  setLayout(plot(bush));
  plant('fern', 10, 2);
  cancel();
  undo();
  pick(bush);
  lift();
  nudge(1, 0);
  redo();
  expect(edit).toMatchObject({ held: null, lifted: null, selected: bush });
  expect(items()).toEqual([bush, item('fern', 10, 2)]);
});

it('takes the selected item away, unless it carries something', () => {
  const bridge = item('bridge', 30, 16),
    lantern = item('paperLantern', 31, 20);
  setLayout(plot(bridge, lantern));
  select({ from: [metres(30.5, 0)[0], 5, metres(0, 17.5)[1]], way: [0, -1, 0] });
  expect(edit.selected).toBe(bridge);
  lift();
  expect(edit).toMatchObject({ held: null, lifted: null, problem: 'carries' });
  expect(remove()).toBe('carries');
  expect(items()).toHaveLength(2);
  pick(lantern);
  expect(edit.problem).toBeNull();
  expect(remove()).toBeNull();
  expect(edit.selected).toBeNull();
  expect(items()).toEqual([bridge]);
  undo();
  expect(items()).toEqual([bridge, lantern]);
});
it('takes away the bush planted last, or the one in the hand', () => {
  plant('bush', 2, 2);
  plant('bush', 6, 2);
  remove();
  expect(items()).toEqual([item('bush', 2, 2)]);
  expect(edit.held?.id).toBe('bush');
  cancel();
  pick(items()[0]);
  lift();
  nudge(1, 0);
  remove();
  expect(items()).toEqual([]);
  expect(edit).toMatchObject({ held: null, lifted: null });
});

it.each([
  [0, [0, -1]],
  [90, [-1, 0]],
  [180, [0, 1]],
  [270, [1, 0]],
  [-90, [1, 0]],
  [400, [0, -1]],
])('moves the selected item away from the player whichever way the camera looks: %i', (yaw, [dx, dz]) => {
  const bush = item('bush', 10, 10);
  setLayout(plot(bush));
  pick(bush);
  turnPlot((yaw * Math.PI) / 180, true);
  setView('pond', true);
  const away = () => {
    const [x, z] = itemCentre(edit.held ?? bush);
    return worldToScreen(x, 0, z);
  };
  const [, before] = away();
  nudge(0, -1);
  expect(edit.held).toEqual(item('bush', 10 + dx, 10 + dz));
  expect(away()[1]).toBeLessThan(before);
  nudge(0, 1);
  const [left] = away();
  nudge(1, 0);
  expect(away()[0]).toBeGreaterThan(left);
});
it('moves the brush with the arrows', () => {
  choose('dig');
  expect(edit.at).toEqual([orbit.x, orbit.z]);
  nudge(2, -1);
  expect(edit.at).toEqual([orbit.x + 2 * CELL, orbit.z - CELL]);
});

it('spreads the fish once when finished, and only if the water changed', () => {
  setFish(20);
  const inNew = () => fish.filter((f) => basinAt(f.x, f.z) === basinAt(-6, -6)).length,
    dig = () => {
      choose('dig');
      edit.brush = 2;
      paintTo(-6, -6);
      endPaint();
    };
  dig();
  expect(inNew()).toBe(0);
  undo();
  redo();
  expect(inNew()).toBe(0);
  stopEdit();
  const settled = inNew();
  expect(settled).toBeGreaterThan(0);
  // Everybody back into the old pond: planting, or digging and taking it back, sends nobody anywhere.
  setLayout(plot());
  const cells = pondCells();
  paint(cells, -6, -6, 1, 1);
  setLayout({ water: encodeCells(cells), items: [] });
  startEdit();
  plant('bush', 50, 40);
  choose('dig');
  paintTo(6, 0);
  endPaint();
  undo();
  stopEdit();
  expect(inNew()).toBe(0);
});
it('leaves nothing behind when finished', () => {
  const bush = item('bush', 2, 2);
  setLayout(plot(bush));
  pick(bush);
  lift();
  nudge(1, 0);
  stopEdit();
  expect(edit).toMatchObject({ on: false, tool: 'look', held: null, lifted: null, selected: null, problem: null });
  expect(marks().some(Boolean)).toBe(false);
  expect(items()).toEqual([bush]);
});
it('starts from one round pond, and takes that back', () => {
  const before = plot(item('bush', 2, 2));
  setLayout(before);
  startEmpty();
  const cells = emptyCells();
  paint(cells, 0, -3, 1.2, 1);
  expect(garden.layout).toEqual({ water: encodeCells(cells), items: [] });
  undo();
  expect(garden.layout).toBe(before);
});

it('selects the nearest of two items behind each other', () => {
  const near = item('stoneLantern', 30, 40),
    far = item('stoneLantern', 30, 34);
  setLayout(plot(far, near));
  const from = [itemCentre(near)[0], 0.3, 6];
  expect(select({ from, way: [0, 0, -1] })).toBe(near);
  expect(select({ from: [from[0], 0.3, -7], way: [0, 0, 1] })).toBe(far);
  expect(select({ from, way: [0, 0, 1] })).toBeNull(); // both lie behind
  expect(edit.selected).toBeNull();
});
it('finds an item whose side runs through the very middle of the view', () => {
  const bush = item('bush', 32, 23); // its west side at x = 0
  setLayout({ water: encodeCells(pondCells().map((wet, c) => (c % COLS > 34 ? wet : 0))), items: [bush] });
  expect(select({ from: [0, 5, 2], way: [0, -1, -1] })).toBe(bush);
  expect(select({ from: [0, 5, 2], way: [0, -1, 0] })).toBeNull();
});
it.each([0, 0.7, 2.5, 4])('looks along the same line as camHit turned by %f', (yaw) => {
  Object.assign(viewport, { w: 1280, h: 720 });
  updateRect();
  moveOrbit(2, -5);
  turnPlot(yaw);
  settle();
  for (const [sx, sy] of [
    [640, 360],
    [100, 650],
    [1200, 200],
  ]) {
    const { from, way } = rayAt(sx, sy),
      [px, py] = screenToFrame(sx, sy);
    for (const h of [0, 0.5]) {
      const t = (h - from[1]) / way[1],
        hit = camHit(px, py, h)!;
      expect(from[0] + t * way[0]).toBeCloseTo(hit[0], 8);
      expect(from[2] + t * way[2]).toBeCloseTo(hit[1], 8);
    }
    expect(from).toEqual(cam.p);
    expect(from).not.toBe(cam.p);
  }
});

it('tells the interface only what it shows, and the grid only what it draws', () => {
  let told = 0;
  const off = on('editChanged', () => told++),
    after = (act: () => void) => {
      const [t, v] = [told, edit.version];
      act();
      return [told - t, edit.version > v];
    };
  expect(after(() => choose('bush'))).toEqual([1, true]);
  aimAt('bush', 2, 2);
  expect(after(() => aimAt('bush', 4, 4))).toEqual([0, true]);
  expect(after(() => aim(...metres(5.1, 5.1)))).toEqual([0, false]);
  expect(after(() => drop())).toEqual([1, false]);
  expect(after(() => choose('dig'))).toEqual([1, true]);
  expect(after(() => (edit.brush = 2))).toEqual([1, true]);
  expect(after(() => paintTo(-6, 0))).toEqual([0, true]);
  expect(after(() => paintTo(-5, 0))).toEqual([0, true]);
  expect(after(() => cancel())).toEqual([0, true]);
  expect(after(() => undo())).toEqual([1, false]);
  expect(after(() => undo())).toEqual([0, false]);
  expect(after(() => stopEdit())).toEqual([1, true]);
  expect(after(() => stopEdit())).toEqual([0, false]);
  off();
});
it('covers the whole plot with its marks', () => expect(marks()).toHaveLength(COLS * ROWS));
