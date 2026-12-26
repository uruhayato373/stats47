---
slug: savings-rate-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: fa0f33dd1ed24139a64b72f945381bb2217d6268df9c59e4fc9e7a97e2e11643
date: 2026-12-26
---

## 評価サマリ

題と冒頭が「貯蓄率の高い市は残高も多いか」を問い、相関0.50という答えを返しています。2025年の順位を扱う記事とは、5年平均と残高との関係という役割で分かれています。全文を読み直し、貯蓄率の5年平均、各年の1位と最下位、47市平均の推移、相関0.50、可処分所得との相関0.56と0.68を観測値と点の値から再計算して一致を確かめました。家計調査の2018年の調査票変更は総務省統計局の案内で確認しました。

## 指摘

- [MINOR][型:code] data/savings-rate-average-ranking.json の rankingKey が electricity-consumption-expenditure になっています(公開版から同じ)。avg-savings-rate-worker-households に直してください。
- [MINOR][型:reader-value] 「世帯主の配偶者のうち女の有業率」もあります、で始まる3文は、比べていない指標の紹介で読者の答えになりません。削ってください。

## 判定理由

値と定義に公開を止める誤りはありません。貯蓄現在高の5年平均は図のJSONと本文の一致までを確かめていて、各年の観測値からの再計算はしていません。
