# Task 8: state of the garden editor

Status: DONE_WITH_CONCERNS (additions to the interface, and gaps for Tasks 9 and 10 to know of)

## Additions to the interface (nothing in the brief was renamed)

- `canUndo()`, `canRedo()`: Task 10 shows them, the brief had no name for them.
- `edit.at: readonly [x, z]` in metres: middle of the brush and of the held item. For dabbing with Enter (`paintTo(...edit.at); endPaint()`) and for the camera following the arrows.
- `edit.brush = 2` is an accessor: assigning it updates marks and `version` and sends `editChanged`.
- rules.ts: `same` exported; `noRoom(layout, id)` and `fixedCells(layout)` taken out of `whyNot` and `withWater`, so the editor asks the same rule. `whyNot` no longer checks `tooMany` for an item being moved: moving never raises the count.

## For Task 9 and 10

- `marks()` shows nothing for an item that is selected but not held. If the selection should be visible on the plot, Task 9 has to draw it from `edit.selected`.
- Second finger during a stroke: `cancel()` drops only the stroke and keeps the brush.
- Lifting changes nothing the interface shows, so it sends no `editChanged`; `version` can stay the same as well. Set `shadow.dirty` from the code that calls `lift`, `drop`, `nudge`, `undo` and `cancel`, or by watching `edit.lifted`.
- `marks()` returns the live array; it is replaced, not changed, when `version` rises.
- A drop that is refused leaves the item in the hand; `cancel()` puts it back.

## Decisions

- Brush sizes are widths (spec: "แปรงมีสามขนาด: 50 ซม. 1 เมตร และ 2 เมตร", radius = half).
- `undo()` with something held, lifted, or a stroke in progress only puts that back; the next one undoes. `redo()` puts it back and then redoes.
- A newly planted item becomes the selection, so Delete right after Enter removes it (Task 10's keyboard test). `cancel()` after planting therefore takes two calls until nothing is left.
- After planting, the copy in the hand lies on the new item. `problem` stays null (marks 1) until it moves to other cells; dropping it there again still says 'taken'.
- When no more fit (`tooMany`, `full`) the item leaves the hand after the drop, and `choose` refuses it with that problem.
- `choose` starts at the middle of the view (`orbit.x/z`), also for a brush, and clears the selection.
- `turn()` on a selected item turns it in place as one step, or sets `problem`. `nudge()` on a selected item lifts it; `drop()` or `cancel()` ends that, so a whole move is one step.
- A brush that is not painting marks all its cells, also those that already are what it makes, or it could not be seen over water. During a stroke only cells that will change (1) or are refused (2) are marked; a refused cell that already is what the brush makes is 0.
- `noPond`, `carries` and `tooMany` stay until the next action; moving the brush does not clear them.

## Tests

RED: `npx vitest run tests/unit/editor.test.ts` failed to resolve `@/domain/garden/editor` (did not exist).
GREEN: 40 passed in that file; `check.sh` (types, lint, format, all unit tests) passed.
Broken on purpose, each caught by a test: ray along a side, turning in place with `round`, no spread at the end, spread without a change of water, painting only at the end points, a step for dropping in place.
Not run: browser tests. Nothing draws or calls the editor yet.

## Files

src/domain/garden/editor.ts, src/domain/garden/rules.ts, src/domain/events.ts, src/domain/camera.ts, tests/unit/editor.test.ts

## Found while reading it again

`aim` skipped everything while the item stayed on the same cells at its present angle, so the bamboo could miss an angle that fits, depending on where the pointer came from. Test `turns the bamboo as soon as another angle fits, wherever the pointer came from` failed before and passes now: 41 tests in the file. A consequence: turning the bamboo by hand to an angle that does not fit lasts only until the pointer moves, as the brief asks of `aim`.

Commits: 35daf75 Turn the bamboo wherever the pointer came from;43ab14d Keep track of what the player is building;
