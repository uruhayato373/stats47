---
slug: professor-income-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: f4f969c406670efb032bfeea087f98b2f4292c92322b6aa9eefed70b25433cf3
date: 2026-12-26
---
## 評価サマリ
前回の BLOCK 4件 (年収の定義、高専の教授、17県の説明、理由の断定) はすべて直り、順位の入れ替わりも直っている。順位、金額、平均977.8万円と中央値979.2万円は図の47県の値から計算し直して一致した。定義は data/metrics/university-professor-annual-income.ts と合う。

## 指摘
- [MINOR][型:causal] 「同じ県内でも国立・私立・医学部の有無で大きく異なります」は本文に裏付けが無い。「異なる場合があります」にする。
- [MINOR][型:value] 「上位は首都圏・関西・中京の大都市圏が占め」の後に17県を挙げるが、17県には栃木、高知、富山なども入る。「上位7位は」に限る。

## 判定理由
値、対象、定義に誤りは無く、理由は分からないと明記しているので PASS。
