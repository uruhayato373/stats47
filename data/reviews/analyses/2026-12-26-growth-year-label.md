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

# 2回目の要修正34本の処置 (2026-12-26)

再審査で REVISE になった34本 (slug は各ディレクトリの review.md が REVISE のもの) の指摘を処置し、本文を図の JSON と突き合わせて値で支えられない文を削った。34本とも `published: false` のまま置いた。直した後の blog-critic の再審査はしていない。

## 検査

- `node .claude/scripts/blog/quality-gate.mjs contents/blog/<slug>/article.md` を34本に1本ずつ (8並列) 実行し、34本とも exit 0。
- `node .claude/scripts/blog/lint-article.cjs <34本の slug>` は指摘なし。
- warning (図あたりの本文がやや薄い、相関係数の照合元の source.json が無い、など) は残っている。

## 確かめたこと (2026-12-26 閲覧)

| 記事 | 確かめたこと | 資料と値 |
|---|---|---|
| kei-car-density-prefecture-gap | 軽自動車等の範囲 | [e-Stat 項目定義 H](https://www.e-stat.go.jp/koumoku/koumoku_teigi/H): 原動機付自転車、軽自動車、小型特殊自動車、二輪の小型自動車 |
| expenditure-structure-comparison | 目的別歳出の割合の順位 | stats47 の公開ランキング (衛生・商工・人件・教育の各割合、2022年度)。商工費の3位は長野20.33%、京都は4位 |
| highway-japan-58years | 高速道路の供用延長 | 国土交通省の道路統計年報を検索結果で確認 (約9,203km、2023年度末)。PDF は取得していない |
| local-allocation-tax の記事 | 普通交付税の農業行政費の測定単位 | [地方交付税法](https://laws.e-gov.go.jp/law/325AC0000000211): 農家数 |
| inbound-overnight-guests-prefecture | 2019年の県別の値、2015年の上位3都府県のシェア | 公開 R2 の観測値: 2024年が2019年を下回るのは17県、2015年は49.8% |
| library-museum-cultural-capital | 博物館数の範囲 | 平成27年度社会教育調査の登録・相当施設は1,256館 (検索結果で確認)。図の47県の合計と一致し、類似施設は含まない |
| park-green-space-gap | 北海道の国立公園の数 | [環境省](https://www.env.go.jp/park/hidaka/index.html)と検索結果: 2024年6月25日の指定で道内7か所 |
| park-green-space-gap | 都市公園数の分母 | `data/metrics/urban-park-count-per-100km2.ts`: 可住地面積100km²当たり。本文の「100km²当たり」を直した |
| urban-parks-green-infrastructure | 国営公園が都市公園に入るか | 都市公園法第2条の説明 (国土交通省の掲載を検索結果で確認): 含まれる |
| workplace-accident-regional-map | 度数率・強度率の定義と調査対象 | [e-Stat 項目定義 F](https://www.e-stat.go.jp/koumoku/koumoku_teigi/F)、[労働災害動向調査](https://www.mhlw.go.jp/toukei/itiran/roudou/saigai/23): 強度率は延べ1,000時間あたり、事業所調査は100人以上と総合工事業 (調査対象は検索結果で確認) |
| workplace-accident-regional-map | 給付率の定義 | 公開 R2 の2023年度の給付件数÷適用労働者数が率と一致 (高知14.27%、東京3.04%)。給付件数の定義は[項目定義 J](https://www.e-stat.go.jp/koumoku/koumoku_teigi/J) |
| paved-road-total-length | 総面積との相関と面積あたり延長 | 公開 R2 の総面積 (2023年度、北方地域と竹島を含む): 相関0.60、北海道を除くと0.37。沖縄約3.2km/km²、岩手約1.4、北海道約0.7 |

## 直さなかった、または一部だけ直した指摘

| 記事 | 指摘 | 理由 |
|---|---|---|
| prefectural-height-male-female-gap | 過去の年の推移の表 | 表は足さず、「半世紀続く」を題と本文から外した |
| post-office-last-window | 人口あたりの順位 | 換算値は載せず、順位が上がるという主張を削った |
| workplace-accident-regional-map | 死傷者数の年と出典 | 文を削った |
| forest-coverage-woodland-economy | GDP に占める割合の確認 | 内閣府の公表値は確かめず、割合の記述を外した |
| workplace-accident-regional-map | 強度率の図の単位 | この記事の図の JSON だけ「日/千時間」にした。指標の定義 `data/metrics/work-accident-severity.ts` の単位は「（日/時間）」のままである |

散布図の相関係数や面積との相関は本文の計算で、一部の図には照合用の source.json (pearsonR) が無い。post-office-last-window の散布図は data の JSON が無かったため、記事の郵便局数と携帯電話契約数の公開値から作り直した。

## 最終審査で要修正になった20本の処置 (2026-12-26)

- 対象は `.local/growth-review/fix20.txt` の20本。review.md の指摘はすべて本文、図の JSON、図で処置した。
- 順位データ JSON の `rank` が同じ値の県で連番になっていたため、20本分を同じ値は同じ順位に直した。図の描画は元から同順位で計算するので、描かれる順位は変わらない。
- 一次資料: 学校教育法第134条は e-Gov 法令 API (lawId 322AC0000000026) で本文を取得した。第124条の説明は本文に書いていない。国民年金の納付率の分母は、厚生労働省の公表資料を引く検索結果で、全額免除・学生納付特例・納付猶予の月が除かれることを確かめた (資料の PDF 本体は開いていない)。
- 値を確かめられないため外したもの: 郵便局とコンビニの店舗数、都市公園の「生活圏の公園」という限定、沖縄の高卒初任給と最低賃金を比べた節。
- 検査: quality-gate は20本とも exit 0、lint-article.cjs は指摘なし、20本とも published: false。
