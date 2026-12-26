---
slug: library-museum-cultural-capital
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: f4b076cece04f78d523dde79d9bd4bd35e40d08b09ebda48070b6b6c74d3799d
date: 2026-12-26
---

## 評価サマリ

PASS。前回の3件は直っている。博物館の合計と人口あたりの値、相関係数は data と一致する。

## 指摘

- [MINOR][型:value] まとめの「貸出冊数は滋賀・高知」は2位の東京都を抜いている。修正案: 「滋賀・東京・高知」にする。
- [MINOR][型:chart-text] 「上位5県が両方の図に出るのは高知県だけです」は、貸出の図が47県のタイル地図なので意味が伝わらない。修正案: 「両方で上位5位以内は高知県だけ」にする。

## 判定理由

値と定義の大きな誤りは無い。 照合の範囲は本文の値・順位・年と data の JSON・SVG、必要に応じて data/metrics の定義と公開ランキングの値である。原典の再取得と本番ページの表示は確認していない。内部リンクは公開ページで応答を確認した。
