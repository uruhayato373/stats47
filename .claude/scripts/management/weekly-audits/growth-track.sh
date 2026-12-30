#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/../../../.."
node .claude/scripts/metrics/growth-track.mjs snapshot
