# Shared by the scripts: every worktree gets its own ports and log names, and browser tests take turns.
W=$(cd "$(dirname "$0")/.." && { pwd -W 2>/dev/null || pwd; }); T=$W/tools; me=$(basename "$PWD"); L=$W/logs/$me; mkdir -p $L
case $me in base) P0=5240;; t3) P0=5300;; t4) P0=5320;; t5) P0=5340;; t6) P0=5360;; t7) P0=5380;; t8) P0=5400;; t9) P0=5420;; t11) P0=5440;; *) P0=5460;; esac
turn() { # one browser run at a time on this computer; a turn left behind by a killed run ends after 8 minutes
  until mkdir $W/browser-turn 2>/dev/null; do find $W/browser-turn -maxdepth 0 -mmin +8 -exec rmdir {} \; 2>/dev/null; sleep 2; done
  trap 'rmdir $W/browser-turn 2>/dev/null' EXIT INT TERM
}
