---
name: old-year-is-not-exclusion-reason
description: e-Stat の表を「最新の年が古い」だけで展開の対象から外さない。検索意図があれば古い年のランキングにも価値がある (2026-12-31 オーナー)
metadata:
  type: feedback
---

最新の年が古いこと (2020 年より前など) だけを理由に、指標の展開から外さない。過去のランキングでも、調べる人がいるなら展開する意味がある。

**Why:** 2026-12-31 に「古い年の表は展開しなくてよい」と説明して、オーナーに否定された。`packages/ops/src/estat/table-classification.mjs` の `CURRENT_SINCE_YEAR = 2020` が、中を見ずに一律で外していた。公開済みの古い指標にも検索から来る人がいる (漁港数 2003 年・湖沼数 2005 年など)。

**How to apply:** 同じ内容の新しい年が公開済みなら、古い年は別のページにせず、同じ指標の年 (推移) に足す。新しい年が無い内容は新しい指標にし、いつまでの値かを `seriesEnd` に書く (題に年を入れるのは検査 `[title-year]` が止める)。「記録済みの検索語に無い」も、ページが無い題材では需要が無い証拠にならない (Search Console には自サイトが表示された語しか出ない)。関連: [[expand-first-publish-once]]・[[estat-old-tables-expansion]]
