---
slug: railway-theme-overview
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: 7c3ef36d285aeb172a51120ebcb643350c00798651919c6fff9d8fc8f54ba4d3
date: 2026-12-26
---

## 評価サマリ

REVISE。前回の2件は直っている。駅数、乗降客数、JR輸送人員の値と順位は data と一致する。乗降客数の対象の説明が定義と合わない。

## 指摘

- [BLOCK][型:definition] NOTE の「鉄道駅数と鉄道駅乗降客数は…全ての鉄道を含みます」は合わない。指標の定義では、乗降客数は国土数値情報 S12 に乗降客数が登録されている駅だけの合計である (data/metrics/railway-passengers.ts)。修正案: 「乗降客数は値が公表・登録されている駅だけの合計です」と書き、沖縄が14県を上回る箇所にも添える。
- [MINOR][型:structure] 末尾の4段落は同じ注意の繰り返しである。修正案: 1段落にまとめる。

## 判定理由

定義と合わない文があるため REVISE。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
