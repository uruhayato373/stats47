---
slug: sewage-treatment-coverage-rate-vs-flush-toilet-population
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: c2f1a49e722cdfa3a338385ef7abea46bd3b9d4f54747f4ceaada890a75ea98b
date: 2026-12-26
---

## 評価サマリ

足した下位3県の値(和歌山76.5%、徳島77.5%、高知84.1%)と単純平均91.7%、順位表、相関0.81と偏相関0.75は観測値と一致します。年と年度の書き方が定義と合いません。

## 指摘

- [BLOCK][型:year][gate:FIGURE_YEAR_FORMAT] 汚水処理人口普及率は2023年度、水洗化人口比率は2021年度です。図の見出し、導入の「2023年」「2021年」、WARNINGを年度にそろえてください。題とseoTitleは2021年度だけなので2023年度の図もあることが分かる形にしてください。
- [MAJOR][型:definition] 2指標がずれる理由を未確認の仮説だけで書いています。水洗化人口には単独処理浄化槽(し尿だけを処理)の利用者が含まれ、汚水処理人口普及率には含まれません(徳島県の資料 https://www.pref.tokushima.lg.jp/file/attachment/945622.pdf に、汚水処理人口普及率は単独処理浄化槽と汲み取りを含まないとあります)。これを定義の説明として書いてください。
- [MAJOR][型:causal] 埼玉・宮城を「水洗トイレの普及が先行し、下水道等の整備が追いついてきている途中」とするのは、年の違う1時点の比較からは言えません。削ってください。
- [MAJOR][型:reader-value] 検索語「水洗トイレ 普及率 日本」に対し、全国値を示さず単純平均は「日本全体の水洗化率とは別」とだけ書いています。全国の公表値を出典付きで足してください(値は未確認です)。
- [MINOR][型:source] 本文にdata-sourceが1つもなく、水洗化の図にはランキングへのリンクもありません。出典と対象年度を図の下に足してください。
- [MINOR][型:structure] frontmatterにcategoryがなくtagsが空です。

## 判定理由

品質ゲートのblocker(年度の書き方)があるため、差し替えできません。
