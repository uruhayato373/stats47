---
slug: earthquake-insurance-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 1d4e527531421010be51bcfdbeea2154ca47409ca797be86149f74465d250bb1
date: 2026-12-25
---
## 評価サマリ
差分の再審査（delta）。指標名の取り違えは題まで直り、市の値であることを冒頭で断っています。26年の推移と5年平均は観測値と合います。新しい BLOCK・MAJOR はありません。

## 前回の指摘の確認
- 解消（BLOCK・定義）: 題・seoTitle・見出しを「火災・地震保険料」にし、仙台市の世帯の値だと冒頭で述べています。
- 解消（MAJOR）: 佐賀の追加、想定被害とのずれの削除、5年とも平均を上回る7市の列挙、出典のない時事の書き出しの削除。
- 解消（MINOR）: 年のずれの説明、散布図の宮城の名前、`<ad-slot>` などの削除。

## 指摘
- [MINOR][型:related-link] `/ranking/disaster-damage-amount-per-person` は301で `/ranking/disaster-damage-amount?norm=per_population` へ移ります。移り先を直接指してください。
- [MINOR][型:chart-text] 5年平均の図は「静岡県」「上位5県」と表示されますが、市の値です。2025年の図は市の名前です。
- [MINOR][型:definition] insurance-damage-scatter.json の title が「地震保険料 × 災害被害額」のままです（表示中の SVG の題は正しい名前です）。

## 数値の再計算
2000〜2025年の47市で、仙台の2010年9,297円（26位）、2011年27,196円（1位）、2012年27位、2017年5位、2022年7位、2023年15位、2024年44位、2025年10,561円（35位）、26年平均12,299円（17位）、5年平均12,537円（28位）、2025年と5年平均の上位下位各5市、5年とも平均超の7市と平均未満の6市、被害額の上位4県、相関0.16を確認しました。推移図と散布図の点は観測値と一致します。財務省の案内ページは HTTP 200 でした。

## 判定理由
BLOCK も前回の未解消もないため PASS です。
