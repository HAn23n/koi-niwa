# Task 3 report: save the player's garden beside the classic one, and switch

Status: DONE. Commits d56b30d "Save the player's garden beside the classic one" and c9ace86 "Keep the first day of a moment that two tabs have seen" (branch my-garden-t3, from 8c4878f).

## Implemented

- storage.ts: record version 3 with `garden` and `gardenPets`; `snapshot` writes the open garden from the page and the other one from localStorage as it is then, else from what this page last read or wrote. `loadSave(wanted?)` picks the garden and calls `openPlot` once. `importSave` = check, one `setItem`, then refuse later saves. `leavePage`. Quality tier key `koi-niwa-perf-2-mine` for the plot.
- settings.ts `place`, `gardenFishN`, `CLASSIC_KEYS` (floatLamps still in it); pets.ts `firstPets()`, and `parsePets(raw, base)` now needs a base.
- actions.ts `openPlace`, `uploadSave` loads the page anew, `resetSettings` keeps `place`.
- UI: garden choice in the garden tab, the fish tab's count per garden, export/import usable on the plot. "Loaded" text removed; the import question and the data note mention the garden. `Chip`'s `disabled` (only used for the old lock) removed.
- docs/architecture.md: "Two gardens" and "Saving".

## TDD evidence

- RED: `npx vitest run tests/unit/storage.test.ts` with only the domain changes made: 24 of the 38 tests failed (logs/t3/t3-red.log), e.g. "expected 'classic' to be 'mine'", garden undefined. Expected: storage did not know a second garden.
- Second RED: "keeps what this page saved when the record is lost afterwards", 1 failed / 38 passed: the fallback was the record from page start and undid saved edits. Fixed by remembering what was last written.
- GREEN: 39 passed.

- Third RED: a moment both tabs had seen kept the later day (1 failed / 38 passed); GREEN 39 passed.

## Checks

The browser checks ran on d56b30d. c9ace86 only changes which day wins in the merged book; unit tests and check.sh were run again for it, the browser ones were not.

- check.sh: 269 unit tests, types, lint, format pass.
- Whole e2e (`pw.sh t3all e2e 4`): 43 passed. New: switching keeps both; a garden comes over in a file. The Spotify test now starts from `/?place=mine`; with `saveNow()` taken out of `connectSpotify` it failed (tried on d56b30d only; since fix round 1 the plot is already saved when it starts, and `saveNow()` is there for a second tab that has changed `place`).
- classic.sh: "all pictures match within rounding". Leak and visual projects not run.
- In the browser with localStorage refusing writes: choosing the other garden stays on the page and shows the warning (shots/t3-stuck.png, t3-320.png).

## The cases asked about

| Case                         | What happens                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Two tabs, different gardens  | Each writes only its own fish, garden, count, classic switches. Book days are merged, the stored day first. Other shared settings and `place`: last writer.                          |
| Two tabs, same garden        | A tab that has not changed the layout since it last agreed with the record keeps the record's layout. If both change it, the last wins. Fish: last writer wins, as before this task. |
| pagehide during import       | Before the write: the page's own whole record is saved and the import does not happen. After: refused.                                                                               |
| pagehide while switching     | Written once, later saves refused. `location.replace` leaves no history entry back to a page that no longer saves.                                                                   |
| Storage full or blocked      | Import throws, record untouched, saving goes on, message `cannotSave`. Switching stays put.                                                                                          |
| Damaged parts, version 1-3   | Each fish or part falls back by itself; a damaged garden opens as the starter ponds.                                                                                                 |
| File with garden, no `pets`  | Refused, as today. `gardenPets` missing: garden taken, stored garden fish kept, and the other way round.                                                                             |
| `?place=` against the record | The link wins. The record follows at the next save.                                                                                                                                  |
| Spotify                      | Saves before leaving, because it returns to `/`.                                                                                                                                     |

## Decisions

- `openPlace` and `leavePage` return boolean instead of void (false = could not write), so a full disk cannot lose fish. `saveNow` too.
- Files of version 1 and 2 open the classic garden after import, since they only hold that one.
- A file without a garden also leaves `gardenFishN` alone.
- The other garden's layout is copied unchecked on each save (checking runs all rules on up to 400 items); it is checked when opened or imported.
- The address loses its whole query after switching or importing, `?lang=` too; the language is in the record.
- The e2e "visiting the new plot leaves the saved garden alone" was replaced by the switching test, as saving there is now wanted.

## Concerns

- **Import while a second tab is open.** The import itself is one write and never half done. But the other tab's next save puts its own fish and settings back over the imported ones and keeps the imported other garden, so the record becomes a mix. The live weather can trigger that save without a touch. Before this task such a tab replaced the whole import. Closing the gap needs a signal between tabs (a `storage` event), which the brief does not ask for: the controller's call.
- Fish in two tabs of the same garden: last writer wins, as on the live site.
- If the player stops the loading after a switch or an import, or is offline by then, the old page may stay open and no longer saves (the brief's "refuses every later save"). Nothing tells them.
- With both gardens open in two tabs, F5 on `/` opens whichever saved last.
- tools/pw.sh: a `|` in `-g` breaks its Windows shell; nothing runs and it still ends as if passed.

# Fix round 1 (commits be93efe, and 84df590 with one more line of test)

## Changed

1. **A plot that cannot start.** `loadSave` no longer changes `settings.place`; `rememberPlace()` (storage.ts, called in pond.ts right after `ready`) sets and saves it at once. `openPlace` and the import load `/?place=<garden>`; main.tsx uses that once and takes it out of the address, so a reload opens what the record names. `Failure` (error, lost, no WebGL2, ErrorBoundary) has a "Classic garden" button on the plot: `backToClassic()`, which loads `/?place=classic` even if nothing can be saved.
2. **An old tab drops the garden.** `koi-niwa-garden` holds `{ garden, gardenPets }`, written after the record; a failure there is ignored. It is read only when the record lacks one of the two, each part checked by itself; a damaged one is ignored and the page goes on with what it has read. Import merges over that, so a file without a garden keeps it from either place, and a file with one replaces both copies.
3. **The refused file.** Compares the stored record, then saves again and checks it.

The table above changes in two rows: the record follows `?place=` once that garden has started, not at the next save; an imported file with `place: 'mine'` opens the plot, which is remembered once it has started.

## Checked against what must not break

- `?place=mine` links: open the plot, which is remembered when ready; `?lang=` stays in the address (e2e).
- Import of a file saved on the plot: opens the plot (e2e).
- Spotify return: still the garden the listener left (e2e).
- Leaving in the first seconds: settings can only be changed after `ready`, and the plot is saved as open at that moment, without the 400 ms delay. Leaving earlier opens the classic garden next time; nothing else is lost.

## TDD evidence

- RED: `npx vitest run tests/unit/storage.test.ts` with empty stand-ins for the two new functions: 12 failed, 39 passed (logs/t3/t3fix-red.log): five for finding 1, three for finding 2, and four more import tests whose set-up needs `rememberPlace`.
- GREEN: 51 passed. The test of finding 3 passed at once: the code was right, only the test was weak.
- The two new e2e tests were written with the code, then run against the source of c9ace86: both failed. The first because the old code opened the plot without `?place=mine`, on which the simulated failure depends, so no error screen came; the second because nothing had been saved once the plot was ready. Neither got as far as the missing button.
- GREEN: recovery.spec.ts 7 passed on the final code.

## Checks

- check.sh: 281 unit tests, types, lint, format pass.
- Whole e2e (`pw.sh t3fix e2e 4`): 45 passed, on be93efe; 84df590 changes a test only, and check.sh and recovery.spec.ts ran again on it. New in recovery.spec.ts: a plot that cannot start (reload, and the button), a plot that stopped with full storage.
- classic.sh, visual and leaks not run again: nothing drawn has changed.
- Error screen on a phone's width: shots/t3-failed.png (taken while fading in).

## Decisions

- An imported record always names the classic garden until the plot has started, even if the plot ran here before: the imported garden is another one.
- With storage blocked, reloading a `?place=mine` page now opens the classic garden.

## Concerns

- A plot that has started here before, but is later killed by the browser while loading, still opens on each visit; no screen appears. `/?place=classic` leads out.
- The old tab also drops `gardenFishN` and `place`: the garden and its fish come back, but their number may return to 5 and the classic garden opens first.
