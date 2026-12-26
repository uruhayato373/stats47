---
title: 審査で要修正になった差し替え稿47本の処置
date: 2026-12-26
domain: content
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 審査で要修正になった47本の処置

対象は `review.md` が REVISE の47本。47本とも指摘を処置し、`published: false` のまま置いた。公開、R2 への書き込み、直した後の再審査はしていない。

## 検査

- `node .claude/scripts/blog/quality-gate.mjs contents/blog/<slug>/article.md` は47本とも pass。
- `node .claude/scripts/blog/lint-article.cjs <47本の slug>` は指摘なし。
- quality-gate の warning (本文がやや短い、値の照合の要確認など) は残っている。公開は止めない区分。

## 一次資料で確かめたこと (2026-12-26 閲覧)

| 記事 | 確かめたこと | 資料と値 |
|---|---|---|
| highway-japan-58years | 名神の最初の開通と全線開通、圏央道の開通 | [NEXCO西日本の沿革](https://corp.w-nexco.co.jp/corporate/company/chronology.html): 1963年7月に栗東〜尼崎が開通、1965年7月に全線開通。[大宮国道事務所](https://www.ktr.mlit.go.jp/oomiya/oomiya00130.html): 圏央道の最初の開通は1996年3月。検索結果の抜粋で確認し、PDF は取得していない |
| gasoline-car-society-map | 給油所数 | [資源エネルギー庁](https://www.enecho.meti.go.jp/category/resources_and_fuel/distribution/hinnkakuhou/250730.html): 2024年度末27,009、ピークは1994年度末60,421 (検索結果で確認) |
| consumption-expenditure-multi-person-households-per-month ほか | 社会福祉費の範囲 | [地方財政白書](https://www.soumu.go.jp/menu_seisaku/hakusyo/chihou/32data/2020data/r02czb01-04.html): 老人福祉費・児童福祉費・生活保護費は別区分 (定義の文は検索結果の抜粋で確認) |
| minimum-wage の2本 | 2025年度の額 | [厚生労働省の発表](https://www.mhlw.go.jp/stf/newpage_63030.html): 加重平均1,121円、最高1,226円、最低1,023円。[最低賃金の特設サイト (秋田)](https://saiteichingin.mhlw.go.jp/check/?p=4): 秋田1,031円、2026年3月31日発効 |
| minimum-wage の2本 | 2026年度の額 | [特設サイトの全国一覧](https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.php): 東京1,280円、最低は宮崎1,085円、秋田1,090円。[労働政策研究・研修機構](https://www.jil.go.jp/kokunai/blt/backnumber/2026/10/special_03.html): 加重平均1,177円 (56円増) |
| water-infrastructure-crisis | 値上げの推計の主体 | [EY Japan と水の安全保障戦略機構の2024年の発表](https://www.ey.com/ja_jp/news/2024/04/ey-japan-news-release-2024-04-24): 2046年までに約96%の事業体で値上げの可能性、全体平均48%。厚生労働省の推計ではない |

2026年度の最低賃金はすでに全県で発効しているため、2本の本文には2025年度の値に加えて2026年度の値も書いた。

## 直さなかった、または一部だけ直した指摘

| 記事 | 指摘 | 理由 |
|---|---|---|
| dental-checkup-persons-per-1000-prefecture-gap | 指標が数える健診の範囲 | 実施主体を公開資料で確かめられなかった。学校・職場の健診を含むかは未確認と本文に書いた |
| education-cost-per-child | 高校費と教育費割合の図が無い | 値は公開の R2 と一致した。年度と出典を本文に添え、図は足していない |
| education-expenses-gap | 高校の値の図が無い | 同上。年度と出典を本文に添え、出典の無い一文は削った |
| gasoline-car-society-map | 給油所数と都市ガス世帯数の図が無い | 年度と出典を本文に書き、図は足していない |
| avg-height の床面積の記事、bread、dual-income | 偏相関の人口の出典と年 | 計算の入力を特定せず、偏相関の文を削った |
| road-length の記事 | 偏相関0.50の人口の出典と年 | 同じく削った |

## 残る未確認

- highway-japan-58years の冒頭の動画と国土数値情報の集計は、1962年度の約3.3kmの区間から始まる。公式の最初の開通は1963年で、本文にはその違いを注記したが、動画は作り直していない。
- 「政府が掲げた全国加重平均1,500円」の現在の扱いは確かめていない。本文は「2025年の政府方針で掲げられた」とした。
- 直した本文は blog-critic の再審査を通していない。
