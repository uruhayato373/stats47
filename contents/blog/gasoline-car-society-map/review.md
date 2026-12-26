---
slug: gasoline-car-society-map
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 8f1e92aefc2a96a5f2fdd55bcda7517d6a76d08b277e7506901503406bdcac61
date: 2026-12-26
---

## 評価サマリ

PASS。前回の4件は直っている。相関係数 0.88、倍率、都市ガスの値は data と公開値に一致する。

## 指摘

- [MINOR][型:value] 「傾向と比べて都市ガスが少ないのは北海道です」は、回帰の残差では福岡県も北海道に近い。修正案: 「北海道と福岡県」にする。
- [MINOR][型:style] まとめの「整理します」の一文は中身が無い。修正案: 外す。

## 判定理由

値と定義の誤りは見つからない。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
