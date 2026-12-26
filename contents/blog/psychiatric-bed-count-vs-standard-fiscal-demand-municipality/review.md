---
slug: psychiatric-bed-count-vs-standard-fiscal-demand-municipality
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 612be0b185efbbaafef18e321206c6cd3b5453fca7cd7c13bf78073786e9a323
date: 2026-12-26
---

## 評価サマリ

PASS。前回の2件 (市町村分の合計の明記、人口の差との比較) は直っている。値と順位は図の JSON と一致し、相関係数は約0.91で、人口を共通の要因として因果を否定している。

## 指摘

- [MAJOR][型:year] 本文にも title・description にも年度が無い。精神病床数は2023年、基準財政需要額は2022年度である。修正案: 冒頭と出典の注に両方の年を書く。
- [MINOR][型:correlation] 散布図の「帯」の説明は相関の強さを数値で示していない。修正案: 「相関係数は約0.91」と添える。

## 判定理由

読者が事実を誤って受け取る指摘は見つからなかった。残る指摘がある場合も読みやすさ・体裁・表現の強さの範囲で、公開を止める理由にはしない。
照合の範囲は本文の値・順位・年と data の JSON、必要に応じて data/metrics の定義である。原典の再取得、図の画像の目視、本番ページの表示は確認していない。
