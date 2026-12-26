---
slug: suicide-rate-aging-nexus
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: bc8ac6730fccc03b1968b5a4f6c9ded32fa927f2769ecbe79f7c158fa4c18022
date: 2026-12-26
---

## 評価サマリ

PASS。前回の指摘は直っている。足した65歳以上の割合の図と「20,982人のうち6,283人」は公開R2の2023年の値から再計算して一致した。相談窓口の番号と受付時間は厚生労働省の案内ページ (https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/ 、2026-12-26確認) と一致する。

## 指摘

- [MINOR][型:chart-text] 散布図の題「65歳以上人口割合と自殺者数」と縦軸「自殺者数（人・日本人人口10万人当たり）」は、本文と data の JSON の「自殺率」と呼び方が違う。修正案: 「65歳以上人口割合と自殺率」「自殺率（日本人人口10万人当たり）」にして図を作り直す。

## 判定理由

公開を止める指摘は無い。 照合の範囲は本文の値・順位・年と data の JSON・図の SVG の文字、必要に応じて公開R2の観測値である。原典の再取得、図の画像化しての目視、本番ページの表示は確認していない。
