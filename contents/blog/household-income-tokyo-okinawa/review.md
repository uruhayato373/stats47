---
slug: household-income-tokyo-okinawa
reviewer: blog-critic
mode: delta
verdict: PASS
articleSha256: 3eeaf506a613cb91588ddd1be3551ab22d007cc1dbc60fff3c49c484a1b52460
date: 2026-12-22
---
## 評価サマリ
直前の指摘 (BLOCK 4、MAJOR 7、MINOR 2) はすべて解消しました。ランキング図は4種類とも単位が万円になり、上位は埼玉80.4、東京79.5、富山76.4、広島75.7、福島74.5、下位は愛媛から沖縄46.1で、本文の値と一致します。

## 指摘
- [MINOR][型:year] 散布図の alt が「2024年」だけで、納税義務者割合の年度が抜けています (quality-gate の YEAR_SUFFIX_MISMATCH の警告もこの図の周りです)。
  - 置き換え前: 「![実収入と納税義務者割合の散布図（47都道府県・2024年）](data/income-tax-scatter.svg)」
  - 置き換え後: 「![実収入（2024年）と納税義務者割合（2024年度）の散布図（47都道府県）](data/income-tax-scatter.svg)」
- [MINOR][型:title-promise] 冒頭は理由を特定できないと書くので、description の「理由を読み解く」は言い過ぎです。
  - 置き換え前: 「経済規模の大きい都市と世帯収入の高い県が一致しない理由を、2024年度の納税義務者割合との関係と合わせてデータで読み解く。」
  - 置き換え後: 「経済規模の大きい都市と世帯収入の高い県が一致しない背景を、居住地で集計する調査の性質から考え、2024年度の納税義務者割合との関係も確かめる。」

## 判定理由
BLOCK も MAJOR も無いため PASS です。
