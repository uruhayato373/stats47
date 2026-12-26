---
slug: household-spending-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: e6a33cc49f86bdf7a782645887a23af6c0431a40e5bd0b5db170b9d792a7bc7f
date: 2026-12-26
---
## 評価サマリ
散布図の出典は「家計調査」に直りました。地図の副題だけが前回の指摘のまま残っています。
## 指摘
- [BLOCK][型:source] food-ratio-map.svg と food-ratio-map-dark.svg の副題が「二人以上の世帯（社会・人口統計体系の指標）」のままです。2025年の値は家計調査から取っていて、同じ図の下端「出典：家計調査（表 0002070003）」と食い違います。副題は指標の定義 data/metrics/food-expenditure-ratio-multi-person-households.ts の subtitle から来ているので、この記事の地図では副題を「二人以上の世帯」と指定して2枚を描き直してください。
## 判定理由
1つの図の中で出どころが2通りに読めるため REVISE です。直しは副題の1語です。今回の審査は前回の審査(1af8f790ee)から変わった箇所と前回の指摘に絞り、変わっていない本文と数値は見直していません。
