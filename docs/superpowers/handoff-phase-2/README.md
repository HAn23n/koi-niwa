# Going on with phase 2 on another computer

Phase 2 of "my garden" (the editor) was paused on 2026-12-31 and pushed unfinished. Everything here is a working note. Delete this folder before the branches go to `main`.

## Branches

| Branch             | Holds                            | State                                                                                                                                  |
| ------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `my-garden-smooth` | Phase 1 and tasks 1, 2, 3, 4, 8  | Reviewed and merged. Start here.                                                                                                       |
| `my-garden-t5`     | Bushes, stones, fence            | Quick checks pass. No report, not reviewed.                                                                                            |
| `my-garden-t6`     | Decorations                      | Quick checks pass. Its last commit takes moss off some stones; the stored pictures were not redrawn after it. No report, not reviewed. |
| `my-garden-t9`     | Grid, mouse and fingers          | Unfinished. Quick checks pass, browser tests not run. Starts before task 3 was merged.                                                 |
| `my-garden-t11`    | Boats, wishes, floating lanterns | Written, review not finished. See `task-11-report.md`.                                                                                 |

Not started: tasks 7, 10 and 12, then the review of the whole branch. The plan is `docs/superpowers/plans/2026-12-30-my-garden-phase-2.md`.

## To go on

1. Clone, `npm ci`, `npx playwright install chromium`, check out `my-garden-smooth`.
2. Copy this folder to `.superpowers/sdd/2026-12-30-my-garden-phase-2/` in the checkout (git ignores it). In the notes that folder is called `D`.
3. Tell Claude: "Go on with phase 2, read D/README.md and D/progress.md first." `progress.md` has every decision, what is left over, and which model does which task. The agents named in it live on the first computer only; new ones take over from the branches and reports.
4. `D/tools/classic.sh` compares with pictures from before phase 2, which are not stored. Draw them once from a worktree of `e431dd8`, with D written out in full: `SNAP="D/shots/classic-before/{arg}{ext}" sh D/tools/pw.sh before visual 2 visual.spec.ts --update-snapshots=all`.

## Still in force

- `main` goes live at once. Nothing of this goes there before phase 4 without the owner's word.
- The first computer has the same work under other commit ids. Fetch these branches there before going on, and do not push its old ones.
