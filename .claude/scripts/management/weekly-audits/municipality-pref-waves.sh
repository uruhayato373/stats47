#!/usr/bin/env bash
# 県名×市区町村ランキングを約 100 指標ずつ出す段階の状況と次の一手 (MUNI-PREF-RANKING-WAVES-01・2026-12-08)。
# 予定の段階の解説の進み、出した段階の 4 週後の判定 (全国版の平均と比べて進める / 止める) を出す。⚠ が出たらレビューの課題に書く。
# 呼び出し元: run-weekly-audits.mjs (npm run weekly:audits)。書くものは無い。
set -uo pipefail
cd "$(dirname "$0")/../../../.."
node .claude/scripts/municipalities/prefecture-ranking-waves.mjs
