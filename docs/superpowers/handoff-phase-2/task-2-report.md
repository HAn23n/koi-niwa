# Task 2 report: the ponds of the plot change while it is open

Status: DONE. Commits: 75aeefd, and the one after it ("Keep fish out of rocks, and at home when they touch the bank").

## Implemented

- garden/plot.ts: `garden`, `openPlot(layout?)`, `setLayout(next)`. Order: shore (only if `water` differs), layout and cells, obstacles, fish, sweep of food/boats/wishes, then `gardenChanged`.
- pond.ts: `setObstacles`, `stage`; `clearance`, `swimDist`, `randomSpot`, `basinAt` count obstacles on the plot. Also exported, for fish.ts: `besideRocks`, `leaveRocks`, `roomyBasins`. `setShore` clears the obstacles, so `closePlot` does too.
- fish.ts: `settleFish(spread?)`. A moved fish is laid down whole (best of up to 60 bent poses). Fry are put along their mother's back.
- scenes/plot.ts `reshapeGround`, engine/water.ts `reloadShore`, connectEvents handler, `gardenChanged` event.
- tests: plotChange.test.ts (new, 18), plot.test.ts, `openStill` in plot.spec.ts. main.tsx, bench, leaks, plotInput, loop, orbit and storage tests call `openPlot()` without arguments and needed no change.

## TDD evidence

- RED: `npx vitest run tests/unit/plotChange.test.ts` before any code: 16 failed (16), `garden` undefined (logs/t2-red.log). Expected: nothing existed.
- GREEN: the same: all passed.
- Second round, RED: 2 failed, 16 passed (logs/t2-red2.log): a fed fish came to 0.288 m of a rock of 0.3; a fish with its head 3 cm over the bank was moved to another pond by placing a bush. GREEN: 18 passed (logs/t2-green2.log).

## Checks on the final code

- check.sh: 245 unit tests, types, lint, format pass.
- classic.sh: "all pictures match within rounding".
- plotInput.spec.ts 7 passed; leaks -g "plot" 1 passed (the only one that matches); plot.spec.ts 11 passed on the graphics card, no baseline changed.
- Stress (logs/t2-stress.txt; script not kept): 9 set-ups of rockBig, torii and a cluster, fed / unfed / fastest fish, 6 seeds x 5 minutes x 20 fish: never inside a rock, never ashore.

## Time (Step 4)

AMD Radeon 760M, D3D11, dev server, pond running, 48 changes (24 digs, 24 fills, brushes 0.5, 1 and 2 m), logs/t2-time.mjs and .log. Taken at 75aeefd; the second commit changes only fish.ts and pond.ts and was not timed again.

| ms                                        | median | worst |
| ----------------------------------------- | ------ | ----- |
| setLayout with its listeners              | 33.7   | 42.8  |
| withWater + setLayout (one brush release) | 43.5   | 61.2  |

Under 150 ms. Largest part: buildShore 16.7 median. The next frame's shadow map and full garden layer are NOT in these numbers. Live graphics objects are the same before and after; gl.getError() is 0. Looked at pictures before, after a dig and after a fill (shots/t2-sheet.png): ground, water and shadows follow.

## Decisions

- `basinAt` answers 0 inside a rock, so fish ignore food and the pointer there. Later tasks will see this.
- A fish whose head is over the bank or in a stream mouth (swimDist above -0.15) belongs to the basin its body is in. Otherwise any edit elsewhere could move it.
- A fish whose head is still in water stays, even if its tail is under new land.
- Fish cannot enter a rock at all (`leaveRocks`); the bank stays soft. The classic garden has no obstacles in this list.
- Fish are not sent to a pond whose rocks leave no spot 0.2 m clear, while another has one. If all are full, the widest gap is used.
- Things on new land or under a new rock are swept.
- `openPlot` with no pond a fish can live in goes through `parseLayout`: starter ponds, and the items that still fit.

## Concerns

- Every swimDist/basinAt loops over all rocks, also those on land. Not measured with a garden near 400 items: for Task 12.
- `stage()` measures to the shore only, not to rocks; Task 11 checks lamps with `clearance`, boats and the breath ring may meet a rock.
- `plotScene` is built once per page, so a layout set before the engine listens needs `reshapeGround()`; the app never does that.

# Fix round 1: ponds crowded with rocks

Commit: "Look once for the room rocks leave in a pond" (on top of 8c4878f). Files: pond.ts, fish.ts, plotChange.test.ts.

## Changed

- pond.ts `roomIn`: for each basin the spots clear of rocks, or its widest gap, worked out once and forgotten in `setObstacles` (which `setShore` now calls). `randomSpot` and `roomyBasins` read it.
- pond.ts `besideRocks`: a plain square root in place of `Math.hypot`. With only the first change, 81 rocks still cost 1.18 ms a frame for 20 fish, and 300 rocks 8 ms.
- fish.ts `moveHome`: stops measuring a pose as soon as it is worse than the best one.

## Test

- RED on 8c4878f's pond.ts: `npx vitest run tests/unit/plotChange.test.ts -t "soon finds" --testTimeout=60000`: "expected 43860.8401 to be less than 1000" (logs/t2-red3.log). 1000 calls of `randomSpot` in a packed 3 m pond; the test also checks that the memory is cleared when the rocks go.
- GREEN: plotChange and plot tests 32 passed; the new one took 259 ms in all (logs/t2-green3.log). check.sh on the final code: 246 passed, quick checks passed. No browser runs: only pond.ts and fish.ts changed.

## Times

Node, 20 fish. ms: `setLayout` with all rocks added at once (median of 5 seeds), `stepFish` for all fish (median frame).

| pond                      | rocks | setLayout before          | after | frame before | after |
| ------------------------- | ----- | ------------------------- | ----- | ------------ | ----- |
| 1.5 m, rockBig packed     | 16    | 541                       | 6.4   | 16.6         | 0.27  |
| 1.5 m, flatRock packed    | 24    | 1537                      | 7.7   | 38.5         | 0.29  |
| 3 m, rockBig packed       | 56    | 1922                      | 13.4  | 196          | 0.38  |
| 3 m, rockBig every 1.25 m | 21    | 0.3                       | 2.1   | 0.20         | 0.22  |
| 5 m, rockBig every 1 m    | 81    | 9.1                       | 20.9  | 0.60         | 0.43  |
| 5 m, flatRock packed      | 300   | not finished in 6 minutes | 170   | -            | 1.30  |
| 3 m, no rocks             | 0     | not measured              | 0.0   | -            | 0.12  |

- The message named three of the reviewer's five cases. Those are the first three rows, packed by my own script, so the counts differ (16, 24, 56 instead of 19, 21, 64). The other rows are my own choice, not the reviewer's.
- Other worktrees were working at the same time. "Before" is one run; "after" is the best of three runs, whose setLayout medians differed by up to 1.6 times (logs/t2-crowd-after-*.txt).
- 81 rocks: 0.43 ms a frame, under 1 ms.

## Worth knowing

- An edit in a large pond with some rocks now costs more than before (9 to 21 ms with 81 rocks), because all its spots are checked once instead of the first clear one.
- 300 flat rocks in one 5 m pond: 170 ms for setLayout in the best run and 1.3 ms a frame. Over both limits, but that is a pond paved with rocks; for Task 12 to judge.
- `randomSpot` now picks evenly among the clear spots, which also settles the deferred minor about spots just after a rock.
