---
slug: manufacturing-aichi-dominance
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 43ce34c1406d503fa9ed8173d3daef4c98e68a0e48ecc000b3974ccead235709
date: 2026-11-29
---
## 評価サマリ
再審査です。前回の BLOCK (調査年と実績年の取り違え) は解消しました。本文、「データについて」、推移データの source.json の注記が「2019年以前と2020年以降は比べられない」にそろい、指標定義と一致します。seoTitle の中京の表記と title の「効率」も直っています。値の主張は前回確認した内容から変わっていません。

## 指摘
- [MINOR][型:chart-text] まとめの図の「出荷額が過去最高の373兆円」には調査範囲の変更の注記がありません (本文にはあります)。
- [MINOR][型:reader-value] 「地方の製造業は今」の節は本記事のデータを使わない一般論が中心です。
- [MINOR][型:code] `manufacturing-heatmap.svg` は暗色表示に未対応です (gate の warning)。

## 判定理由
BLOCK はなく、gate に残る blocker は審査の未通過だけでした。PASS とします。
