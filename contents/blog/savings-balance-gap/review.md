---
slug: savings-balance-gap
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: 7ffadc28a9701eadacd85a7102a7d6c80fa6246ffcc38270ff2ca3ec9cd15466
date: 2026-12-26
---
## 評価サマリ
前回の指摘のうち、貯蓄の年を seoTitle と冒頭に足すことと、対象地域の違いを注に足すことは直っています。description の直しで消費支出の年が読み違えられる書き方になり、散布図の出典も値の取得元と合っていません。
## 指摘
- [BLOCK] 散布図 savings-vs-consumption-scatter.svg と income-vs-savings-rate-scatter.svg の出典がどちらも「社会・人口統計体系」ですが、2025年の消費支出、世帯主収入、平均貯蓄率は家計調査の値です(本文の注もそう書いています)。前者は「家計調査・全国家計構造調査」、後者は「家計調査」にしてください。散布図の生成の修正は codex/growth-queue-1226 の 6f2f9212c8 にあります。
- [MAJOR] description の「2019年の都道府県別の貯蓄現在高と消費支出を比べます」は、消費支出も2019年に読めます(実際は2025年)。「2019年の貯蓄現在高と2025年の消費支出を比べます」にしてください。
## 判定理由
図の出典の誤りは2枚の散布図の両方にあり、本文の注と矛盾するためREVISEです。
