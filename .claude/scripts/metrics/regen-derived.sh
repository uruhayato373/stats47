#!/usr/bin/env bash
# 指標の定義 (data/metrics/*.ts)・テーマのカタログ・調査マスタを変えたあとに、それらから作る生成物を依存順にまとめて作り直す。
#
# なぜ要るか (2026-11-02): 家計調査の貯蓄・負債の 4 指標を足したとき、指標の schema・コンテンツ索引・逆引き索引・
# 調査の分類・テーマの依存の写し・掲載価値の生成物が 1 つずつ古くなり、pre-commit と PR の CI で 7 回に分けて落ちた。
# どれも決定的に作り直せるので、1 回で全部作り直してから commit する。
#
#   npm run metrics:regen-derived
#
# 対象外 (この script では作らない):
#   - 既知キー・sitemap のキー: R2 の item.json が要る。sync-snapshots の sync-ranking-keys job が作る
#   - 指標の極性 (data/metrics/policy/polarity.ts): 判断なので手で足す (validate:polarity が止める)
set -euo pipefail
cd "$(dirname "$0")/../../.."

run() { echo "▶ $*"; "$@"; }

run npm --workspace packages/data-configs run metrics:generate-schema
run npm run content:sync
run npm run metrics:build-index
# 出典の辞書 (統計表 ID → 調査)。補助の出典 (supplementalSources) を足したときも古くなる (2026-11-12・11-23 に PR の CI で落ちた)
(cd packages/data-configs && run npx tsx scripts/ssds/build-ssds-provenance.ts)
(cd packages/data-configs && run npx tsx scripts/ssds/build-estat-provenance.ts)
run npx tsx packages/ranking/src/scripts/audit-survey-taxonomy.ts --offline --json data/surveys/taxonomy.json
run npm run generate:catalog --workspace=@stats47/data-configs
run npx tsx packages/data-configs/scripts/generate-theme-dependency-mirror.ts
# 家計調査の全ランキングへのリンク一覧 (指標の追加・isActive の変更で増減する。値は読まない)
run npx tsx .claude/scripts/themes/generate-kakei-ranking-directory.ts
(cd apps/web && run npx tsx scripts/generate-ranking-prominence.ts)

echo "▶ 変わった生成物"
git status --short -- data packages apps/web/src | grep -v '^??' || echo "(なし)"
echo "次: npm run preflight:pr で CI と同じ検査を通してから commit する"
