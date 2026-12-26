---
slug: low-cost-low-income-prefectures
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: 0b1cd0a609f48ea6bacfa27d5b825db433948ded1dffa714eeefe7fd7f5bb828
date: 2026-12-26
---
## 評価サマリ
前回の指摘(費目で見る記事への内部リンクの欠落)は戻っています。図の出典の名前が、2025年の物価の値の取得元と合っていません。
## 指摘
- [BLOCK] 地図 low-cost-low-income-prefectures-tile-grid.svg の下端が「出典：社会・人口統計体系」ですが、2025年の消費者物価地域差指数は総務省「小売物価統計調査(構造編)」(表0003441258)の値です(指標の定義の supplementalSources、years 2025)。出典をそちらにしてください。
- [BLOCK] 散布図 low-cost-low-income-prefectures-scatter.svg も「出典：社会・人口統計体系」だけです。縦軸の物価指数は小売物価統計調査なので「社会・人口統計体系・小売物価統計調査(構造編)」にしてください。散布図の生成の修正は codex/growth-queue-1226 の 6f2f9212c8 にあります。
## 判定理由
審査の範囲は、前の指摘が直ったかと、直しで新しい誤りや答えの欠落が出なかったかの2点です。内部リンクは直っていますが、図の出典の誤りがあるためREVISEです。
