#!/usr/bin/env bash
# macOS counterpart of local-resources.ps1: the local resource check (daily), eligible
# generated-cache/scratch cleanup (daily) and the storage audit (every 30 days).
# No persistent process; each run exits. Windows uses Task Scheduler (the .ps1).
#
# On macOS this is not registered on its own: the daily task (scripts/scheduled/daily-task.sh, woken every
# morning by the Claude scheduled task stats47-daily since 2026-12-03) calls `run` in its morning slot.
#
#   bash scripts/scheduled/local-resources.sh run       # what the daily task runs (cadence-aware)
#   bash scripts/scheduled/local-resources.sh install   # registers git maintenance only (the daily run is the Claude task)
#   bash scripts/scheduled/local-resources.sh remove    # unregister the old com.stats47.local-resources agent
set -euo pipefail

ACTION="${1:-run}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LABEL="com.stats47.local-resources"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
STATE_DIR="$REPO/.local/resource-health"
NODE_PATH_BIN="${NODE_PATH_BIN:-$(command -v node)}"

case "$ACTION" in
  install)
    git -C "$REPO" maintenance start
    echo "git maintenance registered. The daily run is the Claude scheduled task stats47-daily (daily-task.sh)."
    exit 0
    ;;
  remove)
    launchctl unload "$PLIST" 2>/dev/null || true
    rm -f "$PLIST"
    echo "removed: $PLIST"
    exit 0
    ;;
  run) ;;
  *)
    echo "usage: $0 install|run|remove" >&2
    exit 2
    ;;
esac

# Same cadence as local-resources.ps1: check daily / cleanup daily / audit every 30 days.
mkdir -p "$STATE_DIR"
CADENCE="$STATE_DIR/cadence.json"
[ -f "$CADENCE" ] || echo '{}' > "$CADENCE"
TODAY="$(date +%Y-%m-%d)"

cadence_get() { "$NODE_PATH_BIN" -e 'const c=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write(c[process.argv[2]]??"")' "$CADENCE" "$1"; }
cadence_set() { "$NODE_PATH_BIN" -e 'const fs=require("fs");const p=process.argv[1];const c=JSON.parse(fs.readFileSync(p,"utf8"));c[process.argv[2]]=process.argv[3];fs.writeFileSync(p,JSON.stringify(c,null,2)+"\n")' "$CADENCE" "$1" "$2"; }
days_since() { "$NODE_PATH_BIN" -e 'const d=process.argv[1];process.stdout.write(d?String((Date.now()-Date.parse(d))/86400000):"999")' "$1"; }

had_failure=0
for mode in check cleanup audit; do
  [ "$(cadence_get "$mode")" = "$TODAY" ] && continue
  case "$mode" in cleanup) min=1 ;; audit) min=30 ;; *) min=0 ;; esac
  if [ "$min" -gt 0 ] && [ "$(days_since "$(cadence_get "$mode")" | cut -d. -f1)" -lt "$min" ]; then continue; fi
  args=("$REPO/.claude/scripts/lib/local-resources.mjs" "$mode" --record)
  [ "$mode" = cleanup ] && args+=(--apply)
  if "$NODE_PATH_BIN" "${args[@]}" > "$STATE_DIR/$mode.log" 2> "$STATE_DIR/$mode-error.log"; then
    cadence_set "$mode" "$TODAY"
  else
    had_failure=1
  fi
done
[ "$had_failure" -eq 0 ]
