#!/usr/bin/env bash
# 社会・人口統計体系 (SSDS) の都道府県テーブルの全 cat01 を列挙し、ランキング候補の台帳を作り直す
# (2026-10-26 に estat-ssds-enum.yml の定期実行から週次レビューへ移した。手動起動は workflow に残る)。
# 続けて拡充の順番待ちを作り直し、市区町村だけの指標の都道府県版の取りこぼしと、順番待ちが進んでいるかを出す (2026-12-08)。
# 呼び出し元: run-weekly-audits.mjs (npm run weekly:audits)。出力: data/estat/ssds-candidates*.json・ssds-level-links.json・expansion-queue.json
set -uo pipefail
cd "$(dirname "$0")/../../../.."
export NEXT_PUBLIC_ESTAT_APP_ID="$(node --input-type=module -e 'import { getAppId } from "./packages/ops/src/estat/catalog-api.mjs"; process.stdout.write(getAppId(process.env, "apps/web/.env.development"))')"
node .claude/scripts/estat/enumerate-ssds-indicators.mjs || exit 1
node .claude/scripts/estat/build-expansion-queue.mjs >/dev/null || exit 1
npm run --silent estat:expansion-audit || exit 1
node .claude/scripts/estat/check-ssds-level-coverage.mjs --summary
node .claude/scripts/estat/build-expansion-queue.mjs --summary | node -e '
const s = JSON.parse(require("fs").readFileSync(0, "utf8"));
const done = (s.byStatus.generated || 0) + (s.byStatus.published || 0) + (s.byStatus.measured || 0);
console.log(`拡充の順番待ち: 候補 ${s.byStatus.candidate || 0} 件 / 作成・公開まで進んだもの ${done} 件 / 都道府県版の取りこぼし ${s.levelGapPending} 件`);
if (done === 0) console.log("⚠ 順番待ちから 1 件も作られていない (候補が積まれているだけの状態)");
'
node .claude/scripts/estat/check-ssds-level-coverage.mjs
