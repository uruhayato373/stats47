#!/usr/bin/env bash
# NotebookLM を書き手にしてランキング AI 解説を作り、機械監査まで通す (本体: generate-parallel.ts --model notebooklm)。
# R2・公開 outbox には書かない。出力は .local/notebooklm-seo/ai-content/ (合格と不合格で下位フォルダを分ける。不合格は rejected/)。
#   bash .claude/scripts/ai-content/run-notebooklm.sh <rankingKey>[,<rankingKey>...]
# 前提: `~/bin/notebooklm login` 済み。ノートブックは「stats47 SEO」。
set -euo pipefail

if [[ $# -ne 1 || ! "$1" =~ ^[a-z0-9-]+(,[a-z0-9-]+)*$ ]]; then
  echo "usage: run-notebooklm.sh <rankingKey>[,<rankingKey>...]" >&2
  exit 2
fi
cd "$(dirname "$0")/../../.."
OUT="$PWD/.local/notebooklm-seo/ai-content"

NODE_OPTIONS='--conditions react-server' R2_PUBLIC_FETCH_URL="${R2_PUBLIC_FETCH_URL:-$(node -e 'console.log(require("./packages/types/mirror/site-config.cjs").SITE.r2PublicBaseUrl)')}" \
  npx tsx packages/ai-content/src/scripts/generate-parallel.ts \
  --model notebooklm --keys "$1" --out "$OUT" --report "$OUT/report-$(date +%Y%m%d-%H%M%S).json"
