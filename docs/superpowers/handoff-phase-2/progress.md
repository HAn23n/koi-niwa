# SDD ledger — plan: docs/superpowers/plans/2026-12-30-my-garden-phase-2.md

Branch my-garden-smooth in this worktree, start e431dd8. No push. Tools: tools/check.sh, pw.sh, classic.sh (graphics card, seconds to ~100 s). House rules for every dispatch: house-rules.md.
Start: 206 unit, 42 e2e pass, 19 classic pictures equal classic-before.

## Pre-flight

| Tasks    | Checked                                                                                          | Found                                                                     |
| -------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| 1→2,3,8  | Layout, footprint, rules names and types                                                         | agree                                                                     |
| 1 alone  | weights "from the ceilings in Tasks 5-7"                                                         | brief lacks the tables, and 11 kinds have no ceiling → R1                 |
| 1 alone  | itemY for a bridge whose middle cell is land; items partly on water                              | plan would lift the deck above BRIDGE_Y → R2                              |
| 1 alone  | 'full' and MOST_ITEMS                                                                            | no Problem of its own for 400 items → R3                                  |
| 2→4      | reshapeGround and plotScene; stand-in leaves live until 4                                        | leaves may stand in new water between 2 and 4, branch only: fine          |
| 2→11     | stage()                                                                                          | agree                                                                     |
| 3→7,11   | CLASSIC_KEYS without floatLamps, but lamps float at classic spots until 11                       | lamps would lie on land in between → R4                                   |
| 3 alone  | "no e2e imports a file today"                                                                    | wrong: pond.spec "moves everything to another device through a file" → R5 |
| 3→7      | leaveOutClassic sets shishi from the garden                                                      | must also follow gardenChanged → R6                                       |
| 4,5,6    | pictures items-* against "touch no baseline that is not plot-_" and "plot-_.jpg only in Task 12" | contradiction → R7                                                        |
| 4→5      | "lowest below -0.1 for what stands in water" against rocks 'any'                                 | rocks would float over a bed 0.6 deep → R8                                |
| 6→8,9    | snowman shown in all seasons while editing; edit state comes in 8                                | order → R9                                                                |
| 7 alone  | six lamps, fade 0.8 m, 0.03 per cm                                                               | 2*0.01/0.8 = 0.025: agrees                                                |
| 8 alone  | startEmpty "round pond of 1.2 m"; undo while something is held                                   | unclear → R10                                                             |
| 8→9→10   | handleEdit, rayAt, marks, version, store fields                                                  | agree                                                                     |
| 10 alone | keyboard pan touches orbit, not in Files                                                         | allowed: smallest change where moveOrbit lives                            |
| 11 alone | classic values recorded from main                                                                | record from the start commit's code, same thing                           |
| 12 alone | measure after a restart                                                                          | the agent cannot restart the computer → R11                               |

Ruling R1: provisional weights and heights: tables of Tasks 5 and 6 where given, else stoneLantern 1500, mushrooms 600, umbrella 1500, snowman 1500, bridge 1200, bridgeLong 1800, torii 900, flatRock 900, paperLantern 600, shishi 900, lilyPad 600, lotus 1500 — replaced by the real ones as each is modelled — cost if wrong: none, the item tests force the real value.
Ruling R2: itemY is 0 for bridges and for anything with a water cell under it — a deck must lie at BRIDGE_Y whatever is under its middle — cost: a rock at the water's edge sits up to 0.1 m low.
Ruling R3: 'full' covers both the budget and the 400 items — same message to the player.
Ruling R4: floatLamps stays in CLASSIC_KEYS until Task 11 takes it out — cost: none, unreleased.
Ruling R5: the existing import e2e is changed to wait for the new page, plus one that imports a garden.
Ruling R6: the shishi switch on the plot is updated when the garden changes too.
Ruling R7: committed item pictures are few and called plot-items-_.jpg, drawn with SOFT=1 in the task that adds them; other looks are taken as scratch pictures. Existing plot-_.jpg wait for Task 12 — cost: small repo growth.
Ruling R8: what may stand in water reaches down to the bed: rocks, flat rock, torii and bridge posts to -0.6, reeds to -0.1 at least (they have thin stems; go deeper if it shows).
Ruling R9: Task 6 draws the snowman in winter only; Task 9 adds "or while editing".
Ruling R10: radius 1.2 m; undo first puts back what is held, without using up a step of the history.
Ruling R11: measured without a restart, taking turns with the classic garden; said so in the results.

## Tasks

Task 1: dispatched (BASE e431dd8, implementer sonnet)
Ruling R12: the Co-Authored-By line names the model that wrote the commit, not always Opus — the plan's line named the session's model — cost: none.
Task 1: complete (commits e431dd8..0d31332, review clean)
Task 1: minor (deferred): layout.test random run uses the shishi in one direction only, heldCells untested for a turned one
Task 1: minor (deferred): withWater returns a new layout when nothing changed → told to Task 8
Task 1: minor (deferred): pond check also runs when digging (~27 ms, needless)
Task 1: minor (deferred): layout.ts and rules.ts import each other (by the plan)
Task 1: carried: estimated heights, light values, blocks radii to confirm in Tasks 4-7; itemY needs the live plot to match the layout (Tasks 2, 4)
Task 2: dispatched (BASE 0d31332, implementer opus)
Task 2: carried: setLayout median 33.7 ms, brush release 43.5 ms, worst 61.2 (Radeon 760M, 75aeefd), without the next frame's shadow and garden redraw → results file
Task 2: carried: stage() ignores rocks → Task 11; cost of many rocks in swimDist/basinAt → measure in Task 12
Ruling R13: the owner asked whether tasks can be split up (2026-12-30), so tasks that do not build on each other run at the same time, each in its own worktree next to base (t3, t4, t8, ... branches my-garden-tN), and are merged into my-garden-smooth after their own review. The skill's "never in parallel" guards one shared checkout. Waves: 3+4+8 → 5+6+11 → 7+9 → 10 → 12 — cost if wrong: merge work.
Tasks 3, 4, 8: dispatched together (BASE 8c4878f, implementers opus), while task 2 is still under review: a fix to task 2 is merged into them.
Task 2: review 1: 1 Important — the fallback for a pond crowded with rocks is recomputed per frame and up to 60 times per moved fish (8 s for 64 rocks in a 3 m pond)
Task 2: minor (deferred): an edit while the context is being rebuilt is not shown until the next water edit → told to Tasks 10 and 12
Task 2: minor (deferred): leaveRocks does nothing exactly at a rock's centre
Task 2: minor (deferred): randomSpot favours spots just after a rock in row order
Task 2: fix round 1 dispatched
Task 8: implemented 43ab14d, 35daf75 on my-garden-t8. Added for Tasks 9, 10: canUndo(), canRedo(), edit.at; Task 9 watches edit.lifted for shadow.dirty and draws a frame for edit.selected; cancel() during a stroke drops only the stroke; a new planted item becomes the selection. In review.
Task 2: carried: 5 m pond paved with 300 flat rocks: setLayout 170 ms, 1.3 ms a frame → judge in Task 12. Fix round 1 at 3b380dd, in re-review
Task 2: fix round 1/5 (1 addressed, 0 open; commits 8c4878f..3b380dd)
Task 2: complete (commits 0d31332..3b380dd, review clean)
Task 3: implemented d56b30d, c9ace86 on my-garden-t3. openPlace and leavePage return false when the save failed. In review.
Ruling R14: an import while a second tab is open can still be overwritten by that tab's next save — the live site does the same today; a signal between tabs is not asked for — cost if wrong: an import has to be repeated. Told to the owner at the end.
Task 8: complete (commits 8c4878f..35daf75, review clean), merged into my-garden-smooth
Task 8: minor (deferred): lifted can be a copy of the item → Task 9 compares with same(), and keeps the original selection
Task 8: minor (deferred): select() while holding clears problem → Task 9
Task 8: minor (deferred): arrows can push edit.at far off the plot → Task 10 clamps in nudge
Task 8: minor (deferred): test "leaves nothing behind when finished" does not check canUndo/canRedo or a stroke
Task 8: carried: closePlot() must be preceded by stopEdit(); lifted does not trigger editChanged
Task 3: review 1: Important 1 — a plot that cannot start locks the player out of the classic garden. Important 2 (plan-mandated) — a tab of the old site that is still open at release deletes the player's garden with its next save.
Task 3: Ruling R15: Important 2 is fixed now, with a copy of garden and gardenPets under a key of their own that the old site never writes, read when the record has none — losing a garden for good is worse than one more key, and it also covers rolling the site back — cost if wrong: about 45 KB of storage at most.
Task 3: minor (deferred): "refuses a file … and changes nothing" compares only memory (asked for in fix round 1, it is a test that cannot fail)
Task 3: minor (deferred): the old page silently never saves again if the player stops the loading after a switch or import
Task 3: minor (deferred): cannotSave text does not fit a failed import
Task 3: minor (deferred): resetNote does not say the other garden's switches stay
Task 4: implemented 7abd746, dbecaed on my-garden-t4 (also softened gobo on the plot; decor.ts split so the lantern is shared). 400 bushes: ~17 ms a frame against 11-14 empty. In review. Owner picture sent.
Tasks 5, 6: dispatched together (BASE dbecaed = tip of my-garden-t4, implementers opus), while task 4 is under review
Task 4: review 1: 1 Important (leak test's guard cannot fail; the plan asked for it → Ruling R16: resourceCount unchanged by asking for the models before dispose). Fix round 1 dispatched, with the classic shader's extra fbm.
Task 4: minor (deferred): 2 % picture tolerance hides a missing item → Task 12 looks at a lower maxDiffPixelRatio
Task 4: minor (deferred): OVERHANG ignores grow; leaf tips may pop at the screen edge while the camera moves
Task 4: minor (deferred): lawn cost not measured → Task 12
Task 4: minor (deferred): placedItems decodes the water map once per item
Task 4: carried: recovery test should have items placed → Task 12
Task 3: fix round 1 at 84df590, in re-review
Task 3: minor (deferred): if the browser kills the page while the plot loads, on a device where it worked before, it opens again each visit; /?place=classic gets out → tell the owner, look again before release
Task 4: fix round 1 at ac06f55, in re-review
Task 4: fix round 1/5 (2 addressed, 0 open; commits dbecaed..ac06f55)
Task 4: complete (commits 8c4878f..ac06f55, review clean), merged into my-garden-smooth
Task 9: dispatched (BASE 7d5aad8, implementer opus)
Task 3: fix round 1/5 (3 addressed, 0 open; commits c9ace86..84df590)
Task 3: complete (commits 8c4878f..84df590, review clean), merged into my-garden-smooth
Task 3: minor (deferred): a refused write of the garden's copy leaves an older copy that can later win (needs nearly full storage and an old tab) — likely removeItem in the catch
Task 3: minor (deferred): a damaged garden in the record is not replaced from the copy
Task 11: dispatched (BASE df21f4b, implementer sonnet)
Task 11: implemented d032dae, 36e87c2, e137ee4 on my-garden-t11, waiting for review
2026-12-30 ~16:43: usage limit stopped the implementers of tasks 5, 6, 9 with uncommitted work in t5, t6, t9. Resumed 2026-12-31 02:00.
Task 11: in review (opus)
2026-12-31: resumed agents af54b569147807e09 (5), ac67a7da30adba750 (6), a0423d1d4d8171227 (9); told to commit first. Review ranges stay dbecaed (5, 6) and 7d5aad8 (9), but 5/6 merge my-garden-t4 and 9 merges my-garden-smooth: package with the merge base excluded.
Owner's decision 2026-12-31 (models): implementers 5, 6, 9 stay opus (running); 7 opus; 10 and 12 SONNET. Reviewers 5, 6, 10, 12 SONNET; 7, 9, 11 opus. Final whole-branch review opus. Scoped re-reviews of small fixes SONNET. A task that gets stuck on sonnet moves to opus.
Owner 2026-12-31: go on until every task is done, no pauses (still no push).
2026-12-31 PAUSED by the owner ("พักงานก่อน"). Stopped agents 5 af54b569147807e09, 6 ac67a7da30adba750, 9 a0423d1d4d8171227, review of 11 afe323a63af7d81fe. Do NOT resume until the owner says so.
State: t5 7360a3d and t6 60f663d hold the committed work, both said their checks had passed, reports not written, not reviewed. t9 is uncommitted (listener in src/app/input.ts not connected). t11 e137ee4 waits for its review.
On resuming: SendMessage to 5, 6, 9 (report, commit), and to the reviewer of 11 to go on.
Owner: go on at 5 am today ("เดี๋ยวมาทำตอน ตี 5 ของวันนี้"). One-shot wake-up set for about 05:02 in this session. t6 also has one uncommitted line in solid.ts.
Pushed unfinished on 2026-12-31 at the wish of the owner, to go on from another computer. Commit ids in this copy are those of the pushed branches.
