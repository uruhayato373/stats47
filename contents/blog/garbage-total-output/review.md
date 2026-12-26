---
slug: garbage-total-output
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 59ecb51113d0796b994c6c7b702ff1b9effd6d1add89a288d466ba17841beaeb
date: 2026-12-26
---

## 評価サマリ

PASS。前回の7件は直っている。倍率、合計、上位の割合は data と一致する。

## 指摘

- [MINOR][型:value] title などの「404万t」は 4,046,316t (約405万t。図は404.6万トン) である。修正案: 「約405万t」にする。

## 判定理由

丸めの1万tだけで、順位や結論は変わらない。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
