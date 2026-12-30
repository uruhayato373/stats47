#!/bin/bash
# Worker の大きさを、デプロイと同じ束ね方をする wrangler の dry-run で測り、上限を超えたら落とす。
#
# なぜ必要か (2026-12-30 障害・run 52651805850):
#   main へ入った後のデプロイで初めて「Your Worker exceeded the uncompressed size limit」(code 10027) と分かり、
#   main は新しいのに本番は古いままになった。PR の Build Check とデプロイの両方がこれを呼び、main に入る前に止める。
#
# 上限は展開後 64MiB (https://developers.cloudflare.com/workers/platform/limits/#worker-size 、2026-12-30 確認)。
# 60MiB を超えたら警告する。測れなかったときは通さない。
#
# Usage: bash .github/scripts/check-worker-size.sh [WEB_DIR]   (先に OpenNext のビルドが要る)
set -uo pipefail
cd "${1:-apps/web}" || exit 1
LIMIT_KIB=65536
WARN_KIB=61440

out="$(npx wrangler deploy --env production --dry-run 2>&1)"
kib="$(printf '%s\n' "$out" | sed -n 's/^Total Upload: \([0-9]*\).*/\1/p')"
if [ -z "$kib" ]; then
  printf '%s\n' "$out" | tail -20
  echo "::error::Worker の大きさを測れませんでした"
  exit 1
fi
echo "Worker size: ${kib} KiB / ${LIMIT_KIB} KiB"
if [ "$kib" -gt "$LIMIT_KIB" ]; then
  echo "::error::Worker が ${kib} KiB で、Cloudflare の上限 ${LIMIT_KIB} KiB を超えています。サーバーのコードが大きなデータを import・require していないか確かめてください"
  exit 1
fi
if [ "$kib" -gt "$WARN_KIB" ]; then
  echo "::warning::Worker が ${kib} KiB です。${LIMIT_KIB} KiB を超えるとデプロイできません"
fi
