---
slug: local-allocation-tax-prefecture-vs-agriculture-forestry
reviewer: blog-critic
mode: expert
verdict: REVISE
articleSha256: e20f3f7d6acb80728485c742ff7fb741143ce5d22d02d142d3d2f1ad6b157c44
date: 2026-12-26
---

## 評価サマリ

REVISE。図と本文の年・出典の書き方を指標の定義にそろえた差し替え稿を、公開版 4fcaf8c3ae からの差分、図の JSON の値と順位、指標の定義に照らして審査した。事実の誤りにあたる指摘 (BLOCK) は 1 件、読みやすさや出典の体裁の指摘 (MINOR) は 1 件。

## 指摘

- [BLOCK][型:definition] 「地方交付税は市町村への交付分を含む都道府県単位の合計額」は誤りで、指標は都道府県財政 (県の歳入) の値。 修正案: 「市町村分を含まない都道府県の値」に直し、市町村の数を理由にする説明も見直す。
- [MINOR][型:correlation] 散布図の重なりは北海道の影響が大きく、北海道を除くと相関係数は約0.79から0.41に下がる。 修正案: 外れ値の影響を1文添える。

## 判定理由

読者が事実を誤って受け取る指摘が残るため、差し替え稿としての公開は見送る。直した後に変更箇所の再審査が要る。 順位と値は図の JSON と一致。
照合の範囲は本文の値・順位・年と data の JSON、および data/metrics の定義である。原典の再取得、図の画像の目視、本番ページの表示は確認していない。
