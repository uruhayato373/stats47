---
slug: high-school-advancement-rate-vs-per-capita-prefectural
reviewer: blog-critic
mode: delta
verdict: PASS
articleSha256: 6f5ea270ccdfbc9e282b6a1361bd14adba157f50ac5e8f010ff0df34af6e5832
date: 2026-12-22
---
## 評価サマリ
前回の BLOCK (年度と暦年の混在) と MAJOR 4件 (単位、大学進学率の定義、東京都の影響の推測、ポイント表記) は、単位を断り書きで補う形を含めて解消しました。題は大学・短大に直り、冒頭の答えと相関の限定も保たれています。

## 指摘
- [MINOR][型:year] 「2023年度 (2023年3月の卒業者)」は、2023年3月が前の年度に当たるため戸惑う読者がいます。置き換え文: 「学校基本調査の2023年度の値 (2023年3月の卒業者) である高等学校卒業者の進学率と、2021年度の1人当たり県民所得を47都道府県で比べると、ピアソンの相関係数は 0.58 でした。」
- [MINOR][型:chart-text] 「なお、図は万円単位で表示され、本文は千円単位で書いています。」は換算の仕方がありません。置き換え文: 「図は万円単位です。本文の 5,761千円は、図の 576.1万円と同じ値です。」
- [MINOR][型:title-promise] quality-gate が why-unanswered の警告を出します。description の末尾「因果とは言えない理由を考えます。」を「因果とは言えないことを確かめます。」に置き換えます。

## 判定理由
BLOCK と MAJOR は無く、公開できます。
