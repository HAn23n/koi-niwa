# House rules for every task

- Several tasks are done at the same time, each in its own git worktree and branch. Work only in the folder named in your dispatch, on the branch it is on. Never cd to another checkout. Never push, merge, switch branch, stash or rewrite history. Stage files by name, never `git add -A` or `.`. Keep to the files your task names; where you must touch another shared file, keep the change small, because it will be merged with the work of others.
- Read CLAUDE.md (project rules, binding) and plan-head.md next to this file (goal, decisions, Global Constraints, the 29 items with sizes, surfaces and limits, file map). Read docs/architecture.md before touching src/engine or src/scenes. The plan is written in Thai; code, comments, tests and commits are in English.
- Do not edit src/scenes/ground.ts, canopy.ts, foliage.ts or corner.ts. The classic garden must look exactly the same and call Math.random in the same order (use your own seeded generator, as the code around does).
- Test first: write the test, watch it fail for the right reason, make it pass. Smallest complete change: reuse what the codebase has, no options or abstractions nobody asked for, comment only the why. Match the style around you.
- Commit when the task's steps say so. The message ends with a blank line and a Co-Authored-By line naming the model that wrote it, as your own instructions give it, for example:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
- If the brief and the code disagree, take the smallest reading that serves the brief's intent and write it in your report under "Decisions". If it changes an interface other tasks use, report it as a concern.

## Checks (run from the worktree root, Bash tool; set the tool's timeout to 600000 for browser ones)

T=D/tools (the same scripts for every worktree)

- One unit file while working: `npx vitest run tests/unit/NAME.test.ts`
- Before each commit: `sh $T/check.sh` (types, lint, format, all unit tests side by side, ~15 s). `npx prettier --write FILES` fixes format.
- Browser tests on the graphics card: `sh $T/pw.sh NAME PROJECT PARTS [playwright args]`, PROJECT = e2e | visual | leaks. Example: `sh $T/pw.sh t9in visual 1 plotInput.spec.ts`. It starts and stops its own server on its own port; the first test of each part takes ~45 s because shaders compile. Prints only failures and counts; full logs in logs/NAME-*.log. Whole e2e: `sh $T/pw.sh NAME e2e 4` (~80 s).
- Classic garden unchanged: `sh $T/classic.sh NAME` (~50 s) must print "all pictures match within rounding". Run it after touching shaders, src/engine, or anything the classic garden draws with.
- To look at something: write a small script like the ones in tools/ (serve.mjs PORT command... gives a dev server in $LAB), save pictures under shots/, and open them with the Read tool. sheet.mjs OUT COLUMNS WIDTH pictures... puts several on one sheet.
- Keep commands quick: run independent checks side by side in one tool call, at most 4 browser processes at once, and keep a script of your own to about a minute unless a reliable answer needs longer. Do not skip checks to save time, and never run two commands on the same port.
- Kill only processes you started. Pictures stored in tests/visual/baseline are made with SOFT=1 (software renderer) and only plot-* files may ever be added or changed.
- Never print long output: send it to a file under logs/ and read the end.
- Browser runs of all worktrees take turns by themselves, so pw.sh or classic.sh may wait a few minutes before it starts. Start it with run_in_background when you have other work, or with a timeout of 600000. Your own browser scripts: use a port from the range in tools/env.sh for your folder, and one browser at a time.
