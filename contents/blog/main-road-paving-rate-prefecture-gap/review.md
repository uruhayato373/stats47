---
slug: main-road-paving-rate-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: f472dfff2d5dd3fb1310d9741910880eefc64d5c00d853665c763c2e27ad5b9c
date: 2026-12-26
---

## 評価サマリ

PASS。前回の2件は直っている。99%以上の17県、97%未満の11県、中央値 98.3 は data と一致する。

## 指摘

- [MINOR][型:value] 「ほぼすべての県が90％を超え」は、図の値では全県が90%を超える。修正案: 「すべての県が90%を超え」にする。
- [MINOR][型:region] 「関東には舗装率の高い県が多く」は、群馬・栃木・神奈川が中央値より下なので弱い。修正案: 県名を挙げるか外す。
- [MINOR][型:style] まとめの最後の項目に句点が無い。

## 判定理由

値と定義の大きな誤りは無い。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
