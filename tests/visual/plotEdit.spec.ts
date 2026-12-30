/** Building with the mouse and with fingers, and the grid that shows it. Points are metres on the ground. */
import type { Item } from '../../src/domain/garden/layout';
import { type Building, type Step, pair, perform, twoFingers } from '../support/gesture';
import { expect, test } from '../support/pond';

/** On the lawn behind the pond, with the middle of its cells at (-2.75, -6.25). */
const bush: Item = { id: 'bush', x: 20, z: 10, turn: 0 },
  other: Item = { id: 'bush', x: 28, z: 10, turn: 0 };
/** Middles of cells where a bush may stand, and of the pond. */
const HOME = [-2.75, -6.25] as const,
  LAWN = [-1.75, -6.25] as const,
  POND = [0, -3] as const;

/** Whatever happens while building, nobody is fed and no boat is pushed. */
async function build(...args: Parameters<typeof perform>) {
  const seen = await perform(...args);
  expect(seen).toMatchObject({ pellets: 0, boatPushed: false });
  return seen;
}
const still = ({ before, after }: Awaited<ReturnType<typeof perform>>) => expect(after).toEqual(before);
const tap = (id: number, [x, z]: readonly [number, number]): Step[] => [
  ['down', id, x, z],
  ['up', id, x, z],
];

test('what is in the hand follows the mouse', async ({ page }) => {
  const seen = await build(page, [['move', 0, ...LAWN]], 0, { tool: 'bush' });
  expect(seen.edit).toMatchObject({ held: { id: 'bush', x: 24, z: 10 }, problem: null });
  expect(seen.items).toEqual([]);
  still(seen);
});

for (const [name, id] of [
  ['click', 0],
  ['tap', 1],
] as const)
  test(`a ${name} plants what is in the hand, and another stays there`, async ({ page }) => {
    const seen = await build(page, tap(id, LAWN), 0, { tool: 'bush' });
    expect(seen.items).toEqual([{ id: 'bush', x: 24, z: 10, turn: 0 }]);
    expect(seen.edit.held).toMatchObject({ id: 'bush' });
    still(seen);
  });

test('a tap where it does not fit plants nothing, and says why', async ({ page }) => {
  const seen = await build(page, tap(1, POND), 0, { tool: 'bush' });
  expect(seen.items).toEqual([]);
  expect(seen.edit).toMatchObject({ held: { id: 'bush' }, problem: 'needsLand' });
});

for (const [tool, change, id] of [
  ['dig', 'dug', 0],
  ['fill', 'filled', 1],
] as const)
  test(`drawing with the brush changes the pond: ${tool}`, async ({ page }) => {
    const z = tool === 'dig' ? -6 : -3,
      seen = await build(
        page,
        [
          ['down', id, -2, z],
          ['move', id, 0, z],
          ['up', id, 0, z],
        ],
        0,
        { tool },
      );
    expect(seen[change]).toBeGreaterThan(20);
    expect(seen).toMatchObject({ steps: 1, edit: { tool, painting: false } });
    still(seen);
  });

test('a tap selects an item, and one on the ground lets go of it', async ({ page }) => {
  const picked = await build(page, tap(1, HOME), 0, { items: [bush, other] });
  expect(picked.edit).toMatchObject({ selected: bush, held: null });
  still(picked);
  for (const at of [LAWN, POND]) {
    const seen = await build(page, tap(0, at), 0, { items: [bush], selected: bush });
    expect(seen.edit.selected).toBeNull();
    expect(seen.items).toEqual([bush]);
  }
});

for (const id of [0, 1])
  test(`dragging the selected item moves it: ${id ? 'finger' : 'mouse'}`, async ({ page }) => {
    // Taken by its corner: it must not jump to the pointer.
    const [x, z] = [HOME[0] + 0.2, HOME[1] + 0.2],
      seen = await build(
        page,
        [
          ['down', id, x, z],
          ['move', id, x + 0.5, z],
          ['move', id, x + 1, z + 0.25],
          ['up', id, x + 1, z + 0.25],
        ],
        0,
        { items: [bush], selected: bush },
      );
    const moved = { ...bush, x: 24, z: 11 };
    expect(seen).toMatchObject({ items: [moved], steps: 1, edit: { selected: moved, held: null } });
    still(seen);
  });

test('an item dragged to a place that is taken goes back', async ({ page }) => {
  const seen = await build(
    page,
    [
      ['down', 1, ...HOME],
      ['move', 1, ...POND],
      ['up', 1, ...POND],
    ],
    0,
    { items: [bush], selected: bush },
  );
  expect(seen).toMatchObject({ items: [bush], steps: 0, edit: { selected: bush, held: null, lifted: null } });
});

const drag = (id: number, button?: number): Step[] => [
  ['down', id, ...HOME, button],
  ['move', id, HOME[0] + 1, HOME[1], button],
  ['up', id, HOME[0] + 1, HOME[1], button],
];

for (const [name, building] of [
  ['an item that is not selected', { items: [bush, other], selected: other }],
  ['the ground with an item in the hand', { tool: 'bush' }],
] as [string, Building][])
  test(`dragging ${name} moves the view`, async ({ page }) => {
    for (const id of [0, 1]) {
      const { before, after, items, edit } = await build(page, drag(id), 0, building);
      expect(after.x).toBeCloseTo(before.x - 1, 1);
      expect(items).toEqual(building.items ?? []);
      expect(edit).toMatchObject({ tool: building.tool ?? 'look', selected: building.selected ?? null });
    }
  });

test('the view turns, zooms and moves while a brush is in use', async ({ page }) => {
  const unchanged = { dug: 0, filled: 0, steps: 0, edit: { tool: 'dig', painting: false } };
  const turned = await build(page, drag(0, 2), 0, { tool: 'dig' });
  expect(turned.after.yaw).toBeLessThan(-0.1);
  expect(turned).toMatchObject(unchanged);

  const wheel = await build(page, [], 100, { tool: 'dig' });
  expect(wheel.after.goalHeight).toBeGreaterThan(5);
  expect(wheel).toMatchObject(unchanged);

  const middle = await build(page, drag(0, 1), 0, { tool: 'dig' });
  expect(middle.after.x).toBeCloseTo(middle.before.x - 1, 1);
  expect(middle).toMatchObject(unchanged);
});

test('two fingers turn, zoom and move the view while a brush is in use', async ({ page }) => {
  const unchanged = { dug: 0, filled: 0, steps: 0, edit: { tool: 'dig', painting: false } };
  const spread = await build(page, twoFingers(pair(1, 0, [0, -3]), pair(2, 0, [0, -3])), 0, { tool: 'dig' });
  expect(spread.after.goalHeight).toBeLessThan(3.5);
  expect(spread).toMatchObject(unchanged);

  const twist = await build(page, twoFingers(pair(2, 0, [0, -3]), pair(2, 30, [0, -3])), 0, { tool: 'dig' });
  expect(twist.after.yaw).toBeGreaterThan(0.2);
  expect(twist).toMatchObject(unchanged);

  // Their events take turns, so it is a row of small steps.
  const steps: Step[] = [
    ['down', 1, -1, -3],
    ['down', 2, 1, -3],
  ];
  for (let x = 0.1; x < 1.05; x += 0.1) steps.push(['move', 1, x - 1, -3], ['move', 2, x + 1, -3]);
  steps.push(['up', 1, 0, -3], ['up', 2, 2, -3]);
  const together = await build(page, steps, 0, { tool: 'dig' });
  expect(together.after.x).toBeCloseTo(together.before.x - 1, 1);
  expect(together.after.z).toBeCloseTo(together.before.z, 1);
  expect(together.after.goalHeight).toBeCloseTo(5, 1);
  expect(together).toMatchObject(unchanged);
});

test('a second finger takes back the dab it began with', async ({ page }) => {
  const seen = await build(
    page,
    [
      ['down', 1, 0, -6],
      ['move', 1, 0.5, -6],
      ['down', 2, 1.5, -6],
      ['up', 2, 1.5, -6],
      // The finger that stays moves the view on, and paints nothing either.
      ['move', 1, 0, -6],
      ['up', 1, 0, -6],
    ],
    0,
    { tool: 'dig' },
  );
  expect(seen).toMatchObject({ dug: 0, steps: 0, edit: { tool: 'dig', painting: false } });
  expect(seen.after.x).not.toBe(seen.before.x);
});

test('a pinch keeps what is in the hand, and plants nothing', async ({ page }) => {
  const seen = await build(page, twoFingers(pair(1, 0, [-2, -6]), pair(2, 0, [-2, -6])), 0, { tool: 'bush' });
  expect(seen).toMatchObject({ items: [], edit: { tool: 'bush', held: { id: 'bush' } } });
});

for (const end of ['cancel', 'blur'] as const) {
  test(`losing the pointer drops the stroke: ${end}`, async ({ page }) => {
    const seen = await build(
      page,
      [
        ['down', 0, -1, -6],
        ['move', 0, 0, -6],
        [end, 0, 0, -6],
        // Coming back without a button paints nothing.
        ['move', 0, 1, -6],
        ['up', 0, 1, -6],
      ],
      0,
      { tool: 'dig' },
    );
    expect(seen).toMatchObject({ dug: 0, steps: 0, edit: { tool: 'dig', painting: false } });
  });

  test(`losing the pointer puts a dragged item back: ${end}`, async ({ page }) => {
    const seen = await build(
      page,
      [
        ['down', 1, ...HOME],
        ['move', 1, ...LAWN],
        [end, 1, ...LAWN],
        // The next finger is the first again.
        ...drag(1),
      ],
      0,
      { items: [bush], selected: bush },
    );
    const moved = { ...bush, x: 24 };
    expect(seen).toMatchObject({ items: [moved], steps: 1, edit: { selected: moved, held: null, lifted: null } });
  });
}
