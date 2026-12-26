---
slug: cc-estat-14-energy-area-chart
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: f59be3dd8109c6742e30c96da0491bd55bf06e3e724d2807af4bdc39641e8615
date: 2026-12-26
---

## 評価サマリ

PASS。図と本文の年・出典の書き方を指標の定義にそろえた差し替え稿を、公開版 4fcaf8c3ae からの差分、図の JSON の値と順位、指標の定義に照らして審査した。事実の誤りにあたる指摘 (BLOCK) は 0 件、読みやすさや出典の体裁の指摘 (MINOR) は 2 件。

## 指摘

- [MINOR][型:style] 本文の単位「75,521,853 Ｍｗｈ」が全角の大小混じりで、同じ記事の「MWh」と表記が違う。 修正案: 「MWh」にそろえる。
- [MINOR][型:source] 「stats47 の規約（`.claude/rules/estat-api.md`）」は、読者が開けない内部のファイル名。 修正案: 規約の中身だけを書く。

## 判定理由

読者が事実を誤って受け取る指摘は見つからなかったため、差し替え稿として公開できる。MINOR は公開を止めない。 図の月次の値、3区分の合計と割合、都道府県別の需要量の順位、仮の JSON から計算した割合を再計算して一致した。
照合の範囲は本文の値・順位・年と data の JSON、および data/metrics の定義である。原典の再取得、図の画像の目視、本番ページの表示は確認していない。
