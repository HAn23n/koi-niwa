# Task 4 report: placed items are drawn; first bush, stone lantern, moss lawn

Status: DONE. Commits: 7abd746 (Draw placed items, with a bush and a stone lantern), dbecaed (Store the pictures of the finished bush and lawn). Picture for the owner: shots/owner-task4.jpg (12 bushes, 2 lanterns, height 5, day).

## Implemented

- Shaders: `PLACED` (`uAt`, `uTurn`, `turned`) in chunks.ts, used first in the vertex shader of `solidProgram` and in `LVS`. `bindProgram` sets both to "not moved".
- scene.ts: `drawPlaced` as in the brief; the only place that sends other values, and it puts them back. `gardenSlices`: ground, all solids, all leaves, petals (not in winter), one slice per item part. `drawShadowCasters` draws every item. `startSolid` skips a second bind.
- scenes/items: `ItemModel`, `itemModel`, `itemWeight` as named. `plants.ts` and `decorations.ts` each export a record of builders (`Models`); a new file of kinds is spread into `BUILDERS` in index.ts. Kinds without a builder have three nulls.
- Bush: 1,796 triangles (core 110, 281 leaves), a few centimetres of leaves over a core of material 2.97 variety 10, which also turns in autumn and carries snow.
- Stone lantern: 432 triangles. The body of `buildToro` became `stoneLantern(M, I, x, z, root)` in decor.ts, used by both gardens. In the plot its foot reaches 7 cm deeper, so it does not hang over a bank.
- Moss lawn in the `m<.5` branch when `uFree` is set. The land around the plot now fades into the lawn; before it changed at a hard line, hidden by the leaves.
- Catalogue: bush weight 1796; lantern height 0.49, weight 432. Light 0.27 / 1.25 is today's and stays.
- `buildPlants`, `plants`, `SQUARE`, `TRIES` are gone. `openStill` moved from plot.spec.ts to tests/support/still.ts, with a fourth argument `items`. A paragraph in docs/architecture.md.

## TDD evidence

- RED: `npx vitest run tests/unit/items.test.ts`: "Cannot find package '@/scenes/items'" (logs/t4/red.log), nothing existed. With the models in: only the two weight tests failed (1800 against 1794, 1500 against 396), as they should until the catalogue was corrected.
- GREEN: 6 passed. The "nothing moved" test runs the real slices on a pretend graphics card, checks that turned items were sent their own place and turn, and that everything of the classic garden is drawn at 0 with (1, 0).

## Checks on the final code

- check.sh: 250 unit tests, types, lint, format pass.
- classic.sh after the shader change (c1) and at the end (c2): "all pictures match within rounding".
- plotItems.spec.ts, software renderer: 2 passed against the stored pictures of dbecaed (plot-items-bushes-0.jpg, -135.jpg), in a run of its own without the update flag. They allow 2 % of the pixels to differ, and an earlier bush passed too, so they do not replace looking.
- Whole e2e on the built site: 42 passed.
- leaks -g plot: 1 passed; it now opens a plot with a bush. plot.spec.ts waves, shadow, smaller picture: 3 passed. Its 8 `plot-*` pictures were not run: they no longer match, as agreed, until Task 12.
- Looked at (shots/t4/): close up (1 to 1.6 m), 2, 3, 5 and 8 m; from several sides; leaves at 100, 50, 35, 17.5 and 8 %; winter, autumn, sakura, night, dusk, rain; on a bank from the water side. On the final code: shots/t4/final.jpg (sides, 17.5 % of the leaves, seasons, night, dusk, rain, and the two stored pictures). The 8, 35 and 50 % looks are from before the last small changes to the leaves.
- Stored pictures: `--update-snapshots` alone keeps an old picture that is within the tolerance. Use `--update-snapshots=all` after small changes; the first commit had stored pictures of an earlier bush.

## Speed (AMD card of this computer, 1600 x 900, sharpest profile, dev server, one run, logs/t4/time.log)

| bushes                  | camera turning, ms a frame | of it processor | camera still |
| ----------------------- | -------------------------- | --------------- | ------------ |
| 0                       | 11.0                       | 0.5             | 14.5         |
| 12                      | 9.6                        | 0.5             | 13.9         |
| 400 (718,000 triangles) | 17.4                       | 3.4             | 17.5         |

Median of 60 to 70 frames, each finished by reading a pixel back, so they are higher than in the running app. Final code. An earlier run gave the same within 3 ms.

## Files changed

New: src/scenes/items/{index,plants,decorations}.ts, tests/support/still.ts, tests/unit/items.test.ts, tests/visual/plotItems.spec.ts, two pictures.
Changed: docs/architecture.md, src/domain/garden/catalog.ts, src/engine/{scene,uniforms}.ts, src/engine/shaders/{chunks,solid}.ts, src/scenes/{decor,plot}.ts, tests/leaks/leaks.spec.ts, tests/unit/plot.test.ts, tests/visual/plot.spec.ts.

## Decisions

- Places and boxes of items are worked out once per layout (`placedItems`), because `itemY` decodes the whole water map on every call. Boxes are 12 cm wider than the cells, as far as a model may reach.
- The spots of shade (`gobo`) are softer and thinner on the plot (`uFree` only). On an open lawn the old ones looked like camouflage. This also lightens everything else on the plot that uses them.
- Pale young leaves grow only towards the top, and leaves stand off only in the upper half: lower ones looked like loose leaves on the ground.

## For the other tasks

- Tasks 5 and 6: the leaf-count test reads `leaves` only. The lathe's jitter must be repeated for leaves on a lathe core (`lump` in plants.ts).
- Task 7: the lantern's windows are dark at night until its light is connected.
- Changing the layout works out every place anew: one read of the water map per item, not timed separately with 400 items (first full picture after placing 400: 96 ms, shadow map included).
- The duckweed along the banks shows more now that no leaves hang over them. Not touched.

## Fix round 1 (ac06f55)

- **Leak test guard.** Before `dispose()` the test reads `resourceCount()`, calls `plotScene()` and `itemModel('bush')`, and reads it again; the two must be equal. `pw.sh t4leak leaks 1 -g "new plot"`: 1 passed. Shown to fail, with the test changed by hand and put back:
  - without the two `openPlot` lines (t4leakA): "Expected: 49, Received: 46", 1 failed (ground, core and leaves missing);
  - with `items: []` (t4leakB): "Expected: 34, Received: 32", 1 failed (core and leaves missing).
  - Only the first of the two rounds can catch this: models are kept for as long as the page is open.
- **Noise of the wild ground** (solid.ts). The `fbm` is back inside `if (wild>.0)`: in the classic garden it runs only where `vU.y<.6`, as before this task, and on the plot only where the wild ground shows. The formula is the same. The gain was not timed.
- classic.sh c3: "all pictures match within rounding". plotItems.spec.ts, software renderer: 2 passed. check.sh: passed.
