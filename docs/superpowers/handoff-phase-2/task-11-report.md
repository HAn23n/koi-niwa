# Task 11 report: boats, wishes, lanterns, breathing ring and fireworks in the player's pond

Status: DONE_WITH_CONCERNS. Branch my-garden-t11.

## Implemented

- `pond.ts`: `openWater()` (like `stage()` but counting rocks; largest pond first, any pond if rocks filled it), `NO_ROOM`, `runsAground()`,
  lantern places on the plot (spiral around `openWater()`, clearance > 0.2, 0.5 m apart first, then 0.34 m so that drifting lanterns never pass through each other (a small pond holds fewer); cached, cleared in `setObstacles`).
  `stage()` returns what it did before.
- Boats: start 0.6 x r from the open water towards the player, sail away from them (start, velocity and heading rotated by `cam.yaw`).
- Wishes: scattered within 0.6 x r. Wishes and boats on the plot never move into a bank or rock.
- Where rocks leave less than 0.12 m of room, no boat or wish is released (nothing is counted in the book either) and no lantern floats.
- Ring: at `openWater()`, scaled by min(1, max(r, 0.25) / 0.73).
- Fireworks: the same spread around a point 1.4 m beyond the orbit's middle, along the camera's direction.
- Sound: `boom` and the wish `chime` pan by what the plot's camera sees (`heardAt`); classic passes the raw x as before.
- UI: garden tab on the plot keeps the garden choice, season, moss, duckweed, real moon, floating lanterns (+ count, note); scene tab hides the view tiles; Dock leaves out "life".
- `floatLamps` removed from `CLASSIC_KEYS`.

## Decisions

- `floatLamps` is now one setting for both gardens, like the season. An existing record keeps the classic value and the plot uses it. No new field, so `SAVE_VERSION` is unchanged.
- `light.lampK` follows the time of day on the plot whatever is switched off (as task-7-brief says it should). Otherwise the switch would also darken wish lanterns and, later, placed lanterns.
- Starting to breathe on the plot moves the view to the ring (`moveOrbit`, a jump, not eased), so it cannot run off screen. Not in the brief.
- With rocks in the way, the ring, boats and wishes use `openWater()` instead of `stage()`; without rocks the two are equal (tested).
- The lantern places are not exactly "around stage()" for the same reason.

## TDD evidence

- Classic values were recorded first, on the untouched code (df21f4b), with a seeded Math.random: releaseBoat x2, sendWish x3, fireworks, 10 s of stepping, lamps, ring in both views, 253 random calls.
- RED: `npx vitest run tests/unit/stage.test.ts tests/unit/storage.test.ts` before the change: 17 failed (e.g. "openWater is not a function", "expected -0.43 to be greater than 0": things placed at the classic spots, off the plot's water). The classic test passed.
- GREEN: same command after: 72 passed.

## Checks

- `check.sh`: 349 unit tests, types, lint, format passed.
- `classic.sh t11`: all pictures match within rounding.
- Whole e2e (`pw.sh t11 e2e 4`): 45 passed, 1 failed: my new test used the name `โคมหิน`, the switch is `โคมหินริมน้ำ` (so its plot half had passed trivially). Fixed; `plot.spec.ts` then 9/9. The other shards were not rerun; only that test changed.
- Pictures: shots/t11/t11-night.png (small pond at night, 1.1 m brush), t11-phone.png, t11-phone-garden.png (390x844).

## Files

src/domain/{boats,breath,camera,fireworks,pond,settings,sky,wishes}.ts, src/ui/components/Dock.tsx, src/ui/tabs/{GardenTab,SceneTab}.tsx,
tests/unit/{stage,storage}.test.ts, tests/e2e/plot.spec.ts

## Concerns

- Merge with Task 7: it also owns `sky.ts` (lampK). Keep one version of the `place.kind === 'mine'` condition.
- Floating lanterns still fill the lamp light slots on the plot, so they light the banks. Task 7 is to make them glow only.
- `plot-*` night pictures may now differ (lanterns are lit on the plot). Not run or updated here.
- On this branch `rockSmall` has no model, so the picture shows no rock; rocks are covered by unit tests only.
- The plot's taps still pan their plop by world x (interactions.ts, not part of this task). `heardAt` would fix it in one line.
- In a pond that rocks have filled, `releaseBoat`/`sendWish` return silently: `releaseWish`/`fireworks` in actions.ts have already turned the time to night, and `WishTab` clears the typed wish, so that text is lost with no explanation. A message or a kept text would need an interface change; not done.
- No picture was taken of fireworks on the plot; position and pan are covered by unit tests only.
- The pictures were taken before the last commit (lantern spacing 0.24 m then). That commit is plot-only: `check.sh` passed again (349 tests, with the new spacing assertion); classic.sh and e2e were not rerun for it.
