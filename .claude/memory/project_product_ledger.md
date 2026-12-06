---
name: project_product_ledger
description: 商品の台帳と価格実験 (2026-11-04)。判断は product-strategy.json、価格の履歴は price-history.json、集計は週次に自動生成。判定は 2026-12-16・12-30・2027-01-05 の 3 回
metadata:
  type: project
---

商品の判断は `data/products/product-strategy.json` (商品群・決定・次の論点)、価格の実験と変更は `data/products/price-history.json`、集計は `data/products/PRODUCT-LEDGER.md` と管理画面「商品の台帳」。価格と実績は既存の台帳から読み、戦略の台帳に写さない。価格変更は `update-note-price.mjs` で読み戻す。

**Why:** 価格が 3 か所に分かれ判断の記録が無く、note のデータ集はココナラの価格を移しただけだった。

**How to apply:** 実験 PRICE-DATA-PACK-2026-11 の価格・判定日は `data/products/price-history.json` から読み、ここに金額を複製しない。LPの表示変更後の実績は価格だけの効果と読まない。戦略文書への質問は NotebookLM「stats47 商品戦略」へ `notebooklm ask` で行う。「stats47の戦略検討」は他人のブログが混ざっていて使えない。KDP の 35% は KDP セレクト未登録が原因で、登録は 1 冊ずつオーナーが決める (2026-12-03 に KDP は事業から外れ、既刊は出品したまま)。2026-12-04 にノウハウ商品は「e-Stat × Claude Code キット」(¥1,980) 1 本に絞り、データパック 14 本は価格実験の判定まで残す。関連: [[project_monetization_contract]]
