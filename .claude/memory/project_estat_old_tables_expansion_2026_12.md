---
name: estat-old-tables-expansion
description: 2026-12-31 に e-Stat の古い表まで全部を採否し、約 1.16 万件の指標を作ったときの、また踏みやすい罠 (429・登録年の誤り・束の上限・Worker の大きさ・名前で県を引く軸)
metadata:
  type: project
---

2026-12-31 に、最新の年が古い表と検索の少なさで外していた調査をすべて見直し、指標を約 7,300 件から約 1.9 万件に増やした。採否は `data/estat/table-decisions/decisions.json` の `rules` と `oldRules`、経緯は `data/reviews/analyses/2026-12-31-estat-old-tables.md`。

**Why:** 件数が 2 倍を超えると、それまで見えなかった上限に次々と当たる。次に大きく足すときも同じ所で止まる。

**How to apply:**
- e-Stat API への同時アクセスは全体で 10〜16 本まで。超えると 429 が返る。同じ表を使う指標はまとめて 1 回で取り、控えを使い回す。
- e-Stat の表の登録年 (SURVEY_DATE や time の名前) は、実際の調査年とずれている表がある。公表値か前後の回と全国の合計を比べてから年を決める。
- 県のコードが標準の 5 桁でない表は、`areaAxis: {axis:"area", scheme:"name"}` で県名から読める。法務局・地検・地裁の管区は `scheme:"bureau"` (北海道 4 管区を足すので件数だけに使う)。「道具で読めない」を外す理由にする前にこれを試す。
- 指標の定義は `packages/data-configs/src/registry-source.ts` に圧縮して束ねる 2 段構成。定義を足したら `npx tsx packages/data-configs/scripts/build-registry.ts` で作り直す。忘れると取り込みの計算が「指標が無い」で全滅する。
- 新しい指標の取り込みは 1 束 1500 件まで (500 件で 52 分。うち件数によらない分が約 16 分)、起動役は 350 分で切れる。切れたら処理中の束が終わるのを待ち `gh workflow run ingest-new-metrics.yml --ref develop` で続ける。
- 公開中の指標に過去の年を足した分は、develop では取り込まれず、本番反映の後の `ingest-changed-metrics` で入る。
- 分類の道具は同じ題の表の最新の回だけを残す (`superseded`)。採否はそれでよいが、過去の回の年は自動では入らない。題が同じ回と、題は違うが中身が同じ回を探して `supplementalSources` に足す。
- 年を足した後は、時間の欄が「1月」だけの表、年度の並びに混ざった暦年の表、25 県に届かない年を機械で洗う (百貨店の販売額は 1 か月分を年の値にしていた)。
- 海に面した 39 県だけの表は、県コードが標準の 5 桁なら `areaAxis` を付けずに読める (県名読みは 47 県そろわないと止まる)。
- 金額の指標は、メタ情報を `audit-money-unit-scale.ts --fetch` で取ってから単位を照合する。メタに単位が無い表は、値の応答の `@unit` か値の大きさで確かめて同スクリプトの `VERIFIED_SOURCE_UNITS` に書く。
- 標本の小さい調査は、続く 2 回の順位の相関を見てから決める (青少年のインターネット利用は -0.01 で不採用、訪日外国人調査は 0.8 以上だけ採用)。

関連: [[old-year-is-not-exclusion-reason]]・[[e-stat-2026-07-11]]・[[ranking-publish-pipeline-gap]]
