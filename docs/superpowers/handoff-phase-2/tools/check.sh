#!/bin/sh
# The quick checks, side by side; prints only what failed. Run before every commit, from the root of your worktree.
. "$(dirname "$0")/env.sh"
npx tsc --noEmit > $L/c1 2>&1 & a=$!
npx eslint src tests > $L/c2 2>&1 & b=$!
npx prettier --check src tests docs > $L/c3 2>&1 & c=$!
npx vitest run > $L/c4 2>&1 & d=$!
e=0
wait $a || { e=1; cat $L/c1; }; wait $b || { e=1; cat $L/c2; }; wait $c || { e=1; cat $L/c3; }; wait $d || { e=1; tail -80 $L/c4; }
grep -E "Tests " $L/c4; [ $e = 0 ] && echo "quick checks passed"; exit $e
