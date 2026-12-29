#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../../.."
node .claude/scripts/metrics/growth-track.mjs snapshot
