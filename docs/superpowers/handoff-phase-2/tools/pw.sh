#!/bin/sh
# Browser tests on the graphics card, in parts side by side. Usage: pw.sh NAME PROJECT PARTS [playwright arguments]
# PROJECT is e2e, visual or leaks. Full logs: logs/<worktree>/NAME-<part>.log. SOFT=1 uses the software renderer the stored pictures are made with.
. "$(dirname "$0")/env.sh"
n=$1; pr=$2; k=$3; shift 3
turn
g="npx playwright test -c $T/gpu.config.ts --project=$pr --timeout=${TIMEOUT:-90000}"
i=1
if [ $pr = e2e ]; then
  cat > $L/$n.sh <<EOS
i=1; while [ \$i -le $k ]; do $g --shard=\$i/$k --output=$PWD/test-results/$n-\$i "\$@" > $L/$n-\$i.log 2>&1 & i=\$((i+1)); done; wait
EOS
  node $T/preview.mjs $((P0+10)) sh $L/$n.sh "$@"
else
  while [ $i -le $k ]; do node $T/serve.mjs $((P0+i)) $g --shard=$i/$k --output=$PWD/test-results/$n-$i "$@" > $L/$n-$i.log 2>&1 & i=$((i+1)); done; wait
fi
grep -hE "^ +(x|-) |^ +[0-9]+ (passed|failed|flaky|skipped|did not run)|Error:|Expected:|Received:" $L/$n-[0-9].log
for f in $L/$n-[0-9].log; do grep -qE "^ +[0-9]+ passed|No tests found" $f && ! grep -qE "^ +[0-9]+ (failed|did not run)" $f || exit 1; done
grep -qhE "^ +[0-9]+ passed" $L/$n-[0-9].log || { echo "NO TESTS RAN"; exit 1; }
