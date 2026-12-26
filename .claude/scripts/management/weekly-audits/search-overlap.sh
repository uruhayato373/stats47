#!/usr/bin/env bash
# 同じ検索語にサイトの複数ページが出ている組と、答えるページの無い検索語の一覧 (保存済みの GSC を読むだけで、何も書かない)。
# 呼び出し元: run-weekly-audits.mjs (npm run weekly:audits)。組があることは不具合ではないので、読めないときだけ落とす。
set -uo pipefail
cd "$(dirname "$0")/../../../.."
npm run --silent gsc:query-overlap
rc=$?
npm run --silent gsc:unanswered | head -45 || rc=1
exit "$rc"
