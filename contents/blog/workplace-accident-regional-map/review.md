---
slug: workplace-accident-regional-map
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: d0ddffe2938265bd03fdf7bef631a617a5ec814071f513e842a7f78d046ace73
date: 2026-12-26
---

## 評価サマリ

REVISE。前回の12件は直っている。度数率・強度率・給付率・支給額の値と相関係数は data と一致する。高知県の順位が合わない。

## 指摘

- [BLOCK][型:value] 「高知県は、強度率では0.10で中ほどより上の11位です」は合わない。群馬県と同じ値の10位タイである。修正案: 「10位タイ」にする。
- [MINOR][型:value] 「宮崎県と愛媛県がどちらも0.03で続きます」は、0.03が7県の同率であることが分からない。
- [MINOR][型:reader-value] 頻度が高い県の列挙が4位の北海道 (強度率0.16) を抜いている。
- [MINOR][型:style] 「下位には三重県、愛知県の1.40…」は三重県が値なしで重ねて出る。

## 判定理由

順位が値と合わないため REVISE。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
