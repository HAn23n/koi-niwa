# Task 1 report: the player's garden as data, and its rules

## Implemented

- src/domain/garden/catalog.ts: 29 kinds (ItemId union, CATALOG, ITEM_IDS, BUDGET, MOST_ITEMS, BRIDGE_Y). Weights are the provisional ones from the dispatch.
- src/domain/garden/layout.ts: Layout/Item, encode/decodeCells, parseLayout, footprint, itemCentre, itemY, itemBox. Also exported for rules.ts: itemSize, cellAt, isBridge, bridgeUnder.
- src/domain/garden/rules.ts: whyNot, withItem, withoutItem, heldCells, withWater, used.
- src/domain/garden/ponds.ts: added hasPond(cells), reusing soften/distances/findBasins without touching the live shore.
- tests/unit/layout.test.ts: 21 tests.

Nothing calls the new code yet.

## TDD evidence

- RED: `npx vitest run tests/unit/layout.test.ts` before the three modules existed: "Test Files 1 failed (1), Tests no tests", the import of '@/domain/garden/catalog' did not resolve (logs/t1-red.log). Expected: the files did not exist.
- GREEN: same command: "Test Files 1 passed (1), Tests 21 passed (21)" (logs/t1.log).
- `sh tools/check.sh`: "Tests 227 passed (227), quick checks passed" (logs/t1-check.log).
- Browser and classic-picture checks not run: no engine, scene or live code changed.

## Decisions

- Order in whyNot: carries, outside, taken, surface, tooMany, full. So a bush on a bridge is 'taken', and 'full' only appears for an otherwise valid item (parseLayout ignores it).
- 'full' is never given for a move (moving set): a garden over budget from a save can still be rearranged.
- A shishi with water under its footprint also answers 'needsBank'.
- A bridge needs some water and one dry end row along its length; off-plot cells before a bank item count as not water.
- moving and the removed item are matched by value (id, x, z, turn), not reference.
- parseLayout: a water string that does not decode (wrong length, not base64) falls back to the starter ponds and keeps the items, the same as a pond-less one; null is for a non-object, non-string water or non-array items. Water bits on the outermost cells are cleared. Extra item fields are dropped. Bridges come first in the result.
- Heights not designed (stoneLantern .5, fern .4, grass .35, paperLantern .23, mushrooms .16, umbrella .72, shishi .55, snowman .4, bridges .2, torii .5, lilyPad .03, lotus .14, flatRock .08) and light y/strength are estimates from today's models; Tasks 4-7 should confirm them against the real ones. rock blocks radii .3 / .18 / .24 likewise.
- Commit trailer says Claude Sonnet 5.6 (the model that wrote it), not the Opus 5.6 line in house-rules.md.

## Concerns

- withWater and parseLayout run the pond check (blur + distance field over 49k samples) each call; fine for a brush release, too slow to call on every pointer move (Task 9 should not).
- itemY reads the live ground(), so it is only right once the layout's water is the open plot (as agreed).
