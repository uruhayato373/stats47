---
slug: savings-balance-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: 8104d47e59a411bf5a4d9b620688fbfefdaca08d26d8334c3432f8611f7fef24
date: 2026-12-26
---

## 評価サマリ

貯蓄現在高の順位と差、相関0.61・0.26、4区分の16/11/14/6県、貯蓄率の順位と平均は R2 の観測値で再現しました。時点の違いも NOTE に書いています。

## 指摘

- [MAJOR][型:year] 貯蓄は2019年の値なのに、seoTitle・description・冒頭の段落に年がありません。description は「2025年の値で」と続くため、貯蓄も2025年に読めます。seoTitle に「(2019年)」、description に「2019年の」を足してください。
- [MAJOR][型:correlation] 貯蓄現在高は県全体、消費支出と世帯主収入は県庁所在市の値で、対象地域も違います。散布図の NOTE に足してください。
- [MINOR][型:source] 公開版にあった出典の data-source がなくなりました。全国家計構造調査と家計調査の統計表への出典を各図の下に戻してください。

## 判定理由

値の誤りが無いため PASS です。年の表示は公開前に直してください。
