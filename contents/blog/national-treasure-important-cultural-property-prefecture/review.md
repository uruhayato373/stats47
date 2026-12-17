---
slug: national-treasure-important-cultural-property-prefecture
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: d1ff2ee3dc4c73bf0ee403109c0b586867f04106f0e858bea607143a1bc9516d
date: 2026-12-13
---
## 評価サマリ
前回 REVISE の BLOCK 1件・MAJOR 2件は本文で直っている。国宝・重要文化財の件数、順位、割合、倍率、中央値、他の層 (登録有形・史跡・伝建・県指定) の値を、公開 R2 (storage.stats47.jp/app/ranking/<key>/values.json) の値と突き合わせて全て一致した (国宝合計1,151、重文合計13,550、国宝2件以下13県、重文100件以上26県と未満21県、栃木10.6%・宮城10.3%・岩手9.9%・石川1.4%・新潟1.1%、下位10県の顔ぶれなど)。東京が国宝1位の理由は「確かめられない」とし、見立てには「確かめていない」と添えているため、参照型の約束 (理由を断定しない) を守れている。

## 前回指摘の確認
- [解消][BLOCK 型:year] description (L6) に「美術工芸品の県別は2017年9月現在の把握分が基準」を足し、L33 の NOTE に同じ基準日の違いを1文書いた。L20 の「2026年12月1日現在」は「文化庁の指定件数一覧の時点」という限定した言い方になり、metric note とも整合する。
- [解消][MAJOR 型:chart-text] L35 に「1件の県は秋田・群馬・新潟・佐賀の4県 (下の図は下位5県までを示すため秋田県は入っていません)」と書かれた。R2 では1件の県は4県、0件は徳島・宮崎で、本文と一致する。同点の1県が図に出ない件は、この断り書きで足りると判断する (図は上位5+下位5の約束どおりで、読者の誤解を生まない)。
- [解消][MAJOR 型:related-link] 2026-12-13 に /ranking/national-treasure-count、important-cultural-property-count、historic-site-scenic-natural-monument-count、registered-tangible-cultural-property-building-count、traditional-building-preservation-district-count、prefecture-designated-cultural-property-count の6ページと、対応する R2 の values.json、リンク先ブログ prefecture-designated-cultural-property-count-prefecture-gap がすべて HTTP 200。前回の410は解消している。
- [解消][MINOR 型:causal] L52 から「指定の手続きが進んだか」の因果の説明が消え、「件数は文化財の保存状態や価値を直接表しません」までになった。
- [解消][MINOR 型:style] 「[仮説]」の内部記法は消え、L37 は「確かめていない見立て」と地の文になった。「内訳が含まれていない」も「この記事で扱う値には」と範囲を限った言い方になった。

## 指摘
- [MINOR][型:source] L66-68 の登録有形・史跡・伝建の件数に年が書かれていない (県指定だけ「2025年5月1日時点」)。値は R2 と一致するため公開は止めない。次回の手直しで「2026年の値で」など1語足すと読み違えが減る。

## 型の審査
参照型の約束 (順位・差・値をすぐ引けて、指標の定義と年が分かる) は満たしている。冒頭で1位・出典・時点を示し、理由は断定していない。`content-types:check` は実行していない。

## 判定理由
BLOCK は0件で、前回の BLOCK・MAJOR はすべて本文で解消した。値と順位は R2 と一致し、リンク先は本番で200。残るのは MINOR 1件のみのため PASS。
