import { expect, it } from 'vitest';
import { BRIDGE_Y, BUDGET, CATALOG, ITEM_IDS, MOST_ITEMS } from '@/domain/garden/catalog';
import { COLS, ROWS, emptyCells, starterCells } from '@/domain/garden/cells';
import {
  type Item,
  type Layout,
  type Turn,
  decodeCells,
  encodeCells,
  footprint,
  itemBox,
  itemCentre,
  itemY,
  parseLayout,
} from '@/domain/garden/layout';
import { heldCells, used, whyNot, withItem, withWater, withoutItem } from '@/domain/garden/rules';
import { basins } from '@/domain/pond';
import { createRng } from '@/scenes/random';

/** A pond of 16 x 12 cells: columns 24..39, rows 18..29. */
const block = () => {
  const c = emptyCells();
  for (let j = 18; j < 30; j++) for (let i = 24; i < 40; i++) c[j * COLS + i] = 1;
  return c;
};
const at = (id: Item['id'], x: number, z: number, turn: Turn = 0): Item => ({ id, x, z, turn });
const garden = (...items: Item[]): Layout => ({ water: encodeCells(block()), items });
const bridge = at('bridge', 30, 16);
/** Non-overlapping azaleas on every dry patch: more than the budget. */
const azaleas = () => {
  const list: Item[] = [],
    wet = block();
  for (let z = 0; z + 3 <= ROWS; z += 3)
    for (let x = 0; x + 3 <= COLS; x += 3) {
      const a = at('azalea', x, z);
      if (footprint(a).every((c) => !wet[c])) list.push(a);
    }
  return list;
};
const byPlace = (l: Layout) => ({
  ...l,
  items: [...l.items].sort((a, b) => a.z - b.z || a.x - b.x || (a.id < b.id ? -1 : 1)),
});

it('knows 29 kinds', () => {
  expect(ITEM_IDS).toHaveLength(29);
  expect(Object.keys(CATALOG)).toEqual(ITEM_IDS);
});

it('packs the water into 512 characters and back', () => {
  const cells = starterCells(),
    text = encodeCells(cells);
  expect(text).toHaveLength(512);
  expect(decodeCells(text)).toEqual(cells);
  expect(decodeCells(text.slice(4))).toBeNull();
  expect(decodeCells('!'.repeat(512))).toBeNull();
});

it('measures the ground an item covers', () => {
  expect(footprint(at('hedge', 62, 0))).toEqual([62, 63, -1, -1, 126, 127, -1, -1]);
  expect(footprint(at('hedge', 0, 0, 1))).toEqual([0, 1, 64, 65, 128, 129, 192, 193]);
  expect(itemCentre(at('bush', 0, 0))).toEqual([-7.75, -8.75]);
  expect(itemY(garden(), at('bush', 2, 2))).toBeGreaterThanOrEqual(0.01);
  expect(itemY(garden(), at('rockBig', 23, 18))).toBe(0);
  expect(itemY(garden(bridge), bridge)).toBe(0);
  expect(itemY(garden(bridge), at('paperLantern', 31, 17))).toBe(BRIDGE_Y);
  const { min, max } = itemBox(garden(), at('flatRock', 30, 20));
  expect(min).toEqual([-0.5, 0, -4]);
  expect(max).toEqual([0, CATALOG.flatRock.height, -3.5]);
});

it('needs dry ground under a bush', () => {
  expect(whyNot(garden(), at('bush', 30, 22))).toBe('needsLand');
  expect(whyNot(garden(), at('bush', 2, 2))).toBeNull();
  expect(whyNot(garden(), at('lilyPad', 2, 2))).toBe('needsWater');
  expect(whyNot(garden(), at('lilyPad', 23, 20))).toBe('needsWater');
  for (const x of [2, 23, 30]) expect(whyNot(garden(), at('reeds', x, 20))).toBeNull();
});

it('takes no two things on one cell', () => {
  expect(whyNot(garden(at('bush', 2, 2)), at('bush', 3, 3))).toBe('taken');
  expect(whyNot(garden(at('bush', 2, 2)), at('bush', 4, 2))).toBeNull();
  expect(whyNot(garden(at('bush', 2, 2)), at('bush', 3, 3), at('bush', 2, 2))).toBeNull();
  expect(whyNot(garden(at('paperLantern', 31, 16)), bridge)).toBe('taken');
});

it('keeps things on the plot, turned or not', () => {
  expect(whyNot(garden(), at('hedge', 62, 0))).toBe('outside');
  expect(whyNot(garden(), at('hedge', 62, 0, 1))).toBeNull();
  expect(whyNot(garden(), at('bush', -1, 0))).toBe('outside');
  expect(whyNot(garden(), at('bush', 0, 47))).toBe('outside');
});

it('wants the bamboo at the edge, facing the water', () => {
  const answers = ([0, 1, 2, 3] as const).map((t) => whyNot(garden(), at('shishi', 30, 16, t)));
  expect(answers).toEqual([null, 'needsBank', 'needsBank', 'needsBank']);
  // +x, -z and -x in turn
  expect(whyNot(garden(), at('shishi', 22, 22, 1))).toBeNull();
  expect(whyNot(garden(), at('shishi', 30, 30, 2))).toBeNull();
  expect(whyNot(garden(), at('shishi', 40, 22, 3))).toBeNull();
});

it('wants a bridge to reach land', () => {
  expect(whyNot(garden(), at('bridge', 30, 20))).toBe('needsCrossing');
  expect(whyNot(garden(), at('bridge', 2, 2))).toBe('needsCrossing');
  expect(whyNot(garden(), bridge)).toBeNull();
  expect(whyNot(garden(), at('bridge', 30, 24))).toBeNull();
  expect(whyNot(garden(), at('bridge', 22, 22, 1))).toBeNull();
  expect(whyNot(garden(), at('bridge', 28, 22, 1))).toBe('needsCrossing');
});

it('lets a paper lantern stand on a bridge, but no bush', () => {
  const l = garden(bridge);
  expect(whyNot(l, at('paperLantern', 31, 20))).toBeNull();
  expect(whyNot(l, at('umbrella', 30, 20))).toBeNull();
  expect(whyNot(l, at('bush', 30, 20))).toBe('taken');
  expect(whyNot(l, at('umbrella', 32, 20))).toBe('taken');
  expect(whyNot(garden(bridge, at('paperLantern', 31, 20)), at('umbrella', 30, 20))).toBe('taken');
});

it('does not take a bridge away under a lantern', () => {
  const lantern = at('paperLantern', 31, 20),
    l = garden(bridge, lantern);
  expect(withoutItem(l, bridge)).toBe('carries');
  expect(whyNot(l, at('bridge', 33, 16), bridge)).toBe('carries');
  expect(whyNot(l, bridge, bridge)).toBe('carries');
  expect(whyNot(l, at('paperLantern', 31, 21), lantern)).toBeNull();
  const bare = withoutItem(l, { ...lantern }) as Layout;
  expect(bare.items).toEqual([bridge]);
  expect(withoutItem(bare, bridge)).toEqual(garden());
});

it('puts a moved item last', () => {
  const a = at('bush', 2, 2),
    b = at('bush', 6, 2);
  expect(withItem(garden(a, b), at('bush', 9, 2), { ...a }).items).toEqual([b, at('bush', 9, 2)]);
});

it('allows one bamboo and twenty lily pads of both kinds', () => {
  expect(whyNot(garden(at('shishi', 30, 16)), at('shishi', 34, 16))).toBe('tooMany');
  const pads = Array.from({ length: 20 }, (_, i) =>
      at(i % 2 ? 'lotus' : 'lilyPad', 24 + (i % 8) * 2, 18 + ((i / 8) | 0) * 2),
    ),
    l = garden(...pads);
  for (const id of ['lilyPad', 'lotus'] as const) expect(whyNot(l, at(id, 24, 28))).toBe('tooMany');
  expect(whyNot(l, at('lilyPad', 24, 28), pads[0])).toBeNull();
  expect(whyNot(l, at('flatRock', 24, 28))).toBeNull();
});

it('stops at the budget', () => {
  let l = garden();
  const all = azaleas();
  let n = 0;
  while (!whyNot(l, all[n])) l = withItem(l, all[n++]);
  expect(whyNot(l, all[n])).toBe('full');
  expect(used(l)).toBeLessThanOrEqual(BUDGET);
  expect(used(l) + CATALOG.azalea.weight).toBeGreaterThan(BUDGET);
  expect(whyNot(l, all[n], all[0])).toBeNull();
});

const posts = (n: number) => Array.from({ length: n }, (_, i) => at('postLantern', i % COLS, (i / COLS) | 0));

it('stops at the most items', () => {
  const l = garden(...posts(MOST_ITEMS));
  expect(used(l)).toBeLessThan(BUDGET);
  expect(whyNot(l, at('postLantern', 0, 40))).toBe('full');
  expect(whyNot(l, at('postLantern', 0, 40), l.items[0])).toBeNull();
});

it('never digs or fills under an item, nor the water before the bamboo', () => {
  const l = garden(at('bush', 2, 2), at('shishi', 30, 16), at('rockBig', 25, 20)),
    held = heldCells(l),
    every = Array.from({ length: COLS * ROWS }, (_, i) => i);
  expect(held.reduce((n, h) => n + h, 0)).toBe(4 + 6 + 3 + 9);
  const dug = decodeCells((withWater(l, every, 1) as Layout).water)!;
  expect(dug[2 * COLS + 2]).toBe(0);
  expect(dug[16 * COLS + 30]).toBe(0);
  expect(dug[10 * COLS + 10]).toBe(1);
  expect(dug[0]).toBe(0);
  expect(dug[10 * COLS + COLS - 1]).toBe(0);
  const filled = decodeCells(
    (
      withWater(
        l,
        [30, 31, 32].map((i) => 18 * COLS + i),
        0,
      ) as Layout
    ).water,
  )!;
  expect(filled).toEqual(block());
});

it('always leaves a pond a fish can live in', () => {
  const every = Array.from({ length: COLS * ROWS }, (_, i) => i);
  expect(withWater(garden(), every, 0)).toBe('noPond');
  expect(basins()).toEqual([]); // the live pond is not touched
});

it('keeps a lantern on a bridge in whatever order they are stored', () => {
  const l = garden(at('paperLantern', 31, 20), bridge);
  expect(byPlace(parseLayout(l)!)).toEqual(byPlace(l));
});

it('drops only the broken items of a damaged save', () => {
  const good = at('bush', 2, 2),
    items = [
      { id: 'constructor', x: 10, z: 2, turn: 0 },
      { id: 'bush', x: 10.5, z: 2, turn: 0 },
      { id: 'bush', x: 14, z: 2, turn: 7 },
      { id: 'nope', x: 18, z: 2, turn: 0 },
      null,
      'bush',
      { ...good, extra: 1 },
      at('bush', 3, 3),
      at('lilyPad', 2, 10),
    ];
  expect(parseLayout({ ...garden(), items })).toEqual(garden(good));
  for (const raw of [null, 3, 'x', {}, { water: 1, items: [] }, { water: '', items: {} }])
    expect(parseLayout(raw)).toBeNull();
});

it('gives a save without a pond the starter ponds', () => {
  for (const water of ['', 'broken', encodeCells(emptyCells())])
    expect(parseLayout({ water, items: [at('bush', 2, 2)] })).toEqual({
      water: encodeCells(starterCells()),
      items: [at('bush', 2, 2)],
    });
});

it('keeps more than the budget from a save', () => {
  const l = garden(...azaleas());
  expect(used(l)).toBeGreaterThan(BUDGET);
  expect(parseLayout(l)).toEqual(l);
  expect(parseLayout(garden(...posts(MOST_ITEMS + 50)))!.items).toHaveLength(MOST_ITEMS);
});

it('reads back what 300 random edits made', { timeout: 60_000 }, () => {
  const rnd = createRng(5),
    int = (n: number) => (rnd() * n) | 0,
    done = { add: 0, rider: 0, bridge: 0, shishi: 0, move: 0, remove: 0, water: 0 };
  let l = garden();
  const random = (id: Item['id']): Item => {
    const turn = int(4) as Turn;
    // Near the pond, where the rules bite.
    const deck = l.items.find((i) => i.id === 'bridge');
    if (CATALOG[id].onBridge && deck && rnd() < 0.7)
      return at(id, deck.x + int(deck.turn % 2 ? 7 : 2), deck.z + int(deck.turn % 2 ? 2 : 7), turn);
    if (id === 'shishi') return at(id, 24 + int(14), 16, 0);
    return at(id, 16 + int(30), 12 + int(22), turn);
  };
  for (let k = 0; k < 300; k++) {
    const op = rnd(),
      old = l.items[int(l.items.length)];
    if (op < 0.1) {
      const c = 10 * int(2) + 14 + int(22) + (14 + int(20)) * COLS;
      const next = withWater(l, [c, c + 1, c + COLS, c + COLS + 1], int(2) as 0 | 1);
      if (next !== 'noPond' && next.water !== l.water) ((l = next), done.water++);
    } else if (op < 0.2 && old) {
      const next = withoutItem(l, old);
      if (next !== 'carries') ((l = next), done.remove++);
    } else if (op < 0.35 && old) {
      const to = random(old.id);
      if (!whyNot(l, to, old)) ((l = withItem(l, to, old)), done.move++);
    } else {
      const item = random(
        rnd() < 0.5
          ? (['bridge', 'paperLantern', 'shishi', 'umbrella'] as const)[int(4)]
          : ITEM_IDS[int(ITEM_IDS.length)],
      );
      if (whyNot(l, item)) continue;
      if (CATALOG[item.id].onBridge && itemY(l, item) === BRIDGE_Y) done.rider++;
      if (item.id === 'bridge') done.bridge++;
      if (item.id === 'shishi') done.shishi++;
      l = withItem(l, item);
      done.add++;
    }
    const back = parseLayout(JSON.parse(JSON.stringify(l)))!;
    expect(byPlace(back)).toEqual(byPlace(l));
  }
  for (const [kind, n] of Object.entries(done)) expect(n, kind).toBeGreaterThan(0);
});
