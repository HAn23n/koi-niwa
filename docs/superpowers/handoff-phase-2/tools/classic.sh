#!/bin/sh
# Draws the 19 pictures of the classic garden and compares them with those from before phase 2. Must print "all pictures match". Usage: classic.sh NAME
. "$(dirname "$0")/env.sh"
SNAP="$W/shots/$me-$1/{arg}{ext}" TIMEOUT=60000 sh $T/pw.sh $1 visual 2 visual.spec.ts --update-snapshots=all | grep -E "passed|failed|Error"
node $T/diff.mjs classic-before $me-$1 > $L/$1.diff; e=$?; grep -E "CHANGED|match|Error" $L/$1.diff; exit $e
