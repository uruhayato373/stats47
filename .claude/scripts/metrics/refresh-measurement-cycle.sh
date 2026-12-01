#!/usr/bin/env bash
# 計測→記録→改善サイクルの週次 state を作り直す。
# 呼び出し元: fetch-metrics-weekly.yml (土曜 02:00 JST。GA4/GSC snapshot の直後) と、土曜の /weekly-review Phase 0b (Mac)。
# レビューでも作り直すのは、土曜のレビューの最初に Mac で取る認証付き計測 (npm run weekly:collect) (A8・note・KDP・楽天) が 02:00 の state に入らないため
# (2026-10-26 に CI の improvement-cycle-weekly.yml から移した)。
# GA4 Admin の監査は週ごとに data/google-admin/audits/<週>.json へ残し (前の週との差分を計測の記録に出すため)、
# 作業用の .claude/state/metrics/google-admin は消す (2026-11-04 オーナー判断。それまでは差分を追えなかった)。
#
# 使い方: bash .claude/scripts/metrics/refresh-measurement-cycle.sh YYYY-Www
set -uo pipefail
WEEK="${1:?YYYY-Www が必要}"
ARGS=(--week "$WEEK")
# GA4 Admin の監査は GA4_PROPERTY_ID を必須にする (CI では既定値に頼らず設定漏れで止める)。Mac のレビューでは
# .env.local に置いていないので、CI の外に限って site-config.cjs の値を使う。
if [ -z "${GA4_PROPERTY_ID:-}" ] && [ -z "${CI:-}" ]; then
  GA4_PROPERTY_ID=$(node -e 'process.stdout.write(String(require("./packages/types/mirror/site-config.cjs").GA4_PROPERTY_ID))')
  export GA4_PROPERTY_ID
fi
# サービスアカウントの鍵は git の外で、本体のチェックアウトの直下にだけある。週次レビューは worktree
# (~/tmp/stats47-wr-<週>) で動くので鍵が見つからず、2026-W47 の監査は credentials-missing で空になった。
# CI の外に限って、本体のチェックアウトの鍵を env で渡す (鍵の中身は表示しない)。
if [ -z "${GOOGLE_SERVICE_ACCOUNT_KEY_JSON:-}" ] && [ -z "${CI:-}" ]; then
  MAIN_ROOT=$(git worktree list --porcelain | awk 'NR==1 {print $2}')
  for KEY_NAME in stats47-f6b5dae19196.json stats47-31b18ee67144.json; do
    if [ ! -f "$KEY_NAME" ] && [ -f "$MAIN_ROOT/$KEY_NAME" ]; then
      GOOGLE_SERVICE_ACCOUNT_KEY_JSON=$(cat "$MAIN_ROOT/$KEY_NAME")
      export GOOGLE_SERVICE_ACCOUNT_KEY_JSON
      break
    fi
  done
fi
if ! node .claude/scripts/google-admin/cli.mjs audit-api > /tmp/google-admin-audit.txt 2>&1; then
  echo "::warning::google-admin audit-api が非0終了 (AdSense 認証など identity 未達でも起きる。custom dimension は builder が status を見る)"
fi
if [ -f .claude/state/metrics/google-admin/api-latest.json ]; then
  mkdir -p data/google-admin/audits
  cp .claude/state/metrics/google-admin/api-latest.json "data/google-admin/audits/$WEEK.json"
  ARGS+=(--admin-audit "data/google-admin/audits/$WEEK.json")
fi
rm -rf .claude/state/metrics/google-admin
node .claude/scripts/products/build-product-ledger.mjs || echo "::warning::商品の台帳を作り直せなかった (未分類の商品がある。data/products/product-strategy.json の商品群を直す)"
node .claude/scripts/metrics/build-measurement-cycle.mjs "${ARGS[@]}"
