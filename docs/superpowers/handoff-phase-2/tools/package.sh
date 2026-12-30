#!/bin/sh
# Usage: package.sh BASE BRANCH NAME - writes the review package of a branch
W=$(cd "$(dirname "$0")/.." && pwd)
bash $(ls -d "$HOME"/.claude/plugins/cache/claude-plugins-official/superpowers/*/skills/subagent-driven-development/scripts/review-package | tail -1) docs/superpowers/plans/2026-12-30-my-garden-phase-2.md $1 $2 $W/review-$3.diff | sed 's/.*phase-2.//'; git diff --stat $1 $2 | tail -15
