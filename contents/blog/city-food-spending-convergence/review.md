---
slug: city-food-spending-convergence
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: dc5d09d9c351e776db3b3a59bd34b6ff546386579ecca1108ede3de321575113
date: 2026-12-26
---
## 評価サマリ
前回の BLOCK (description の古い区間) は「縮んだのは2016年より後」に直り、本文と図と一致する。隔たりの推移、57%、10区分と2区分、遠くなった14市の例、測り方を変えた値は、analysis-summary.json と計算スクリプトの定義に合う。問いに方法・結果・言える範囲で答えている。

## 指摘
- [MAJOR][型:definition] 「直近の3年にはその影響が含まれる可能性がありますが」は、2018年の調査方法の改定が縮みの始まる2016〜2018年の区間にかかる点に触れていない。「縮みが見える時期は2018年の改定と重なる」と1文足すとよい。
- [MINOR][型:structure] 推移の図の直下に source-link が無い。
- [MINOR][型:style] 「値は、都市ごとの割合のばらつきを47市の平均で割ったものです」は、「図の値は」の文の直後に置くと分かりやすい。

## 判定理由
値、対象 (県庁所在市の二人以上の世帯)、期間の取り違えは無いので PASS。MAJOR は限界の書き足しで、結論は変わらない。
