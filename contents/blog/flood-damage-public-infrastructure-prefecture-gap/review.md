---
slug: flood-damage-public-infrastructure-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: ddf64f342927314b6f4b31400099c04d7bf420b7732a4c05cb79b4d73bbf90e8
date: 2026-12-26
---

## 評価サマリ

PASS。変わったのは滋賀県0.45億円と神奈川県0.51億円の1文で、図の JSON の45百万円と51百万円、46位と45位の順と一致する。

## 指摘

- [MINOR][型:chart-text] 順位図は神奈川県と滋賀県をどちらも0.5億円と表示し、順位は45位と46位で分かれる。本文は0.51億円と0.45億円なので誤りではない。修正案: 図の下位の値を小数2桁で表示する。

## 判定理由

公開を止める指摘は無い。 照合の範囲は前回から変わった文と、その値・順位に当たる data の JSON・図の SVG の文字である。原典の再取得、図の画像化しての目視、本番ページの表示は確認していない。
