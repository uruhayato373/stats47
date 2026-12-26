---
title: 似た問いを扱う公開記事の読み比べ (差別化と統合案)
date: 2026-12-26
domain: search
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 似た問いを扱う公開記事の読み比べ

本文を読み比べた 37 組を、統合案 20、差別化 4、そのまま 13 に分けた。直した稿はすべて `published: false` の下書きで、公開、削除、転送は行っていない。効果は測っていない。

## 組の選び方

- 公開版の一覧 (`app/blog/all.json`、1,057 本) の `rankingRefs` で、指標と年が同じ組を機械的に抜き出した。指標と年が 1 つでも重なる組は 2,345 組あり、図の指標と年の集合が完全に同じ組は、都道府県別の人口移動と市町村財政の定型記事を除くと 34 組だった。
- 前回の 122 組の一覧はファイルに残っていないため、主指標でのまとめ直しは再現であり、同じ一覧ではない (135 群 421 本になった)。そこから使い方の連載、食卓の県別紹介、定型記事を除き、題が同じ問いに見えるものの本文を読んだ。題で別の問いと判断した組の本文は読んでいない。
- `npm run gsc:query-overlap` (2026-W51) は 42 組を出し、ブログ同士は 3 組だった。3 組とも下に含む。

## 統合案 (20)

数字は Search Console 2026-W51 の `pages.csv` (表示・クリック)。内部リンクは公開記事の本文から統合される側へ向くリンクの数。外部からのリンクは記録が無く、未確認。`apps/web/src/config/sitemap-blog-entries.ts` は全記事を含むので表では省いた。URL はすべて `https://stats47.jp/blog/<slug>`。

|残す記事|統合する記事|移した答え|統合する側の表示・クリック|残す側の表示・クリック|内部リンク|
|---|---|---|---|---|---|
|allocation-tax-area|local-allocation-tax-prefecture-vs-total-area-excluding|北海道を除くと相関が 0.80 から 0.39 に下がることを移し、公開版の「本物の相関」という説明を直した|271・1|5,277・29|0|
|annual-precipitation-rainy-season-gap|precipitation-snow-regional-gap|降水 1 日あたりの量。降雪量の値は指標で確かめられないので移していない|1,074・21|721・15|1 (extreme-heat-days-prefecture)|
|tuna-medical-expense|tuna-consumption-quantity-vs-national-medical-expense-per|なし|54・1|35・0|0|
|beef-unmarried-ratio|beef-consumption-quantity-vs-unmarried-ratio-male-45-49|なし (統合する側は古い値)|3・0|行なし|0|
|minimum-wage-increase-rate-prefecture-gap|minimum-wage-gap-regional-economy|2020 年度の引き上げが 0〜3 円だったことと、2023 年の給与との相関 0.92|8・0|12・0|0|
|professor-income-prefecture-gap|university-professor-annual-income-prefecture-gap|地方ごとの順位の開き|行なし|222・6|0|
|peach-expenditure-ranking|peach-consumption-expenditure-prefecture-gap|2021〜2025 年の 5 年平均|39・0|139・2|0|
|public-phone-count|public-phone-count-prefecture-gap|なし|136・2|593・9|0|
|public-phone-count|public-phone-prefecture-vanishing|移していない。設置義務の基準は一次資料で確かめてから移す|93・2|593・9|1 (public-phone-count-gap)|
|pachinko-education-cost|pachinko-shop-density-per-10k-vs-high-school-education-cost|なし。前回の案と残す側を入れ替えた。後者は行政の支出である教育費を通学費を含む家計の支出と説明している|89・1|98・1|0|
|inflation-rate-prefecture-gap|cpi-change-regional-pattern|2021〜2025 年の累計と年ごとの 1 位|行なし|16・0|2 (consumer-price-regional-gap、price-index-high-low-prefecture)|
|manufacturing-productivity|manufacturing-labor-productivity-pref|1/24 まで観測中なので移していない。移す候補は 2024 年の値と相関|249・5|523・2|0|
|sunshine-solar-housing-correlation|solar-panel-housing-prefecture-gap|移していない。持ち家の節は観測値で確かめてから移す|9・0|29・0|1 (残す側)|
|inbound-overnight-stay-concentration|inbound-overnight-regional-gap|移していない。外国人比率は観測値で確かめてから移す|34・0|4・0|0|
|census-2025-population-change-rate-prefecture|census-population-change-rate-5y-prefecture-gap|なし|86・2|118・0|0|
|household-consumption-expenditure-ranking|consumption-expenditure-total-prefecture-gap|なし|49・0|37・1|0|
|waste-management-recycling-gap|recycling-rate-gap|最終処分量の上位と最下位。裏付けの無い原因の説明は移していない|84・0|98・0|0|
|sewerage-water-supply-gap|water-sewage-crisis|移していない。老朽管と料金の値は本文に出典が無い|127・1|行なし|1 (water-infrastructure-crisis)|
|dual-income-house-size|dual-income-household-ratio-vs-floor-area-per-dwelling-owner|なし|29・1|43・2|0|
|real-income-taxpayer|real-disposable-income-vs-taxpayer-ratio-per-pref-resident|なし|42・1|238・12|0|

### 公開後の手順 (オーナーの判断後)

1. 残す側の下書きを公開し、本番で本文を確認する。
2. 統合する側へ向く内部リンクを残す側へ付け替える (表の「内部リンク」の記事)。
3. `data/site/url-history/blog-redirects.json` に統合する側から残す側への 301 を登録し、統合する側を非公開にする。cpi-change-regional-pattern と recycling-rate-gap は既存の転送の行き先なので、その行も残す側へ向け直して 2 段の転送にしない。
4. 商品側の参照を確かめる。`apps/web/src/features/products/storefront.generated.ts` は inbound-overnight-regional-gap を、`apps/web/src/features/products/__tests__/storefront.test.ts` は water-sewage-crisis を参照する。
5. `npm run check-datasets` と転送のテストを通す。

## 差別化 (4)

|組|役割の分け方|直した内容|
|---|---|---|
|local-tax-revenue-gap と allocation-tax-area|歳入に占める割合と、金額と面積の関係|検索向けの題から金額の答えを外し、相互にリンクした|
|wheat-flour-consumption-prefecture と wheat-flour-expenditure-vs-quantity|購入量の 19 年の動きと、金額と量のずれ|前者から支出額の節と図を削り、相互にリンクした|
|avg-savings-rate-worker-households-prefecture-gap と savings-rate-gap|2025 年の順位と地図、5 年平均の貯蓄率と残高の関係|後者の検索向けの題を関係の問いにして、相互にリンクした|
|savings-balance-gap と savings-rate-gap|2019 年の残高の順位、貯蓄率との関係|前者の貯蓄率の節から後者へリンクした|

## そのまま (13)

|組|理由|
|---|---|
|roadside-station-count-prefecture-gap と roadside-station-prefecture-gap|数と面積あたりの密度で答えが違い、相互にリンクがある|
|renewable-energy-regional-gap と sunshine-solar-housing-correlation|発電全体と住宅の太陽光で対象が違う|
|overnight-guests-inbound-recovery と inbound-overnight-stay-concentration|15 年の推移と地域の集中で問いが違う|
|fiscal-self-reliance-gap と local-finance-theme-overview|財政力指数の詳説と 3 指標の向きの読み方で役割が違う|
|future-burden-ratio-extreme-gap と local-government-debt-burden|将来負担比率と歳出比で指標が違う|
|future-burden-ratio-extreme-gap と prefectural-debt-future-burden|比率の順位と 1 人当たりの額で問いが違う|
|local-government-debt-burden と prefectural-debt-future-burden|歳出比と 1 人当たりの額で分母が違う|
|dual-income-reversal と household-income-tokyo-okinawa|世帯主収入との差と都市の順位で問いが違う。後者は観測中|
|pork-consumption-expenditure と pork-consumption-quantity|金額の順位の入れ替わりと量の東西差で答えが違う|
|future-population-change-rate-2050-prefecture-gap と 2050-population-map-reading|順位の紹介と地図の読み方。上位と下位の列挙は重なる|
|public-phone-count と public-phone-count-gap|台数と人口あたりの密度で順位が逆になる|
|allocation-tax-area と local-allocation-tax-total-per-capita-ratio|面積との関係と 3 つの比べ方で問いが違う|
|manufacturing-aichi-dominance と manufacturing-productivity|出荷額の総額と生産性。1/24 まで観測中|

## 新記事 38 本と作成中の 500 本との重なり

- 新記事 38 本は題で公開記事と照らした。同じ問いの組は見つからなかった。題の近い火災 (fire-deaths-per-100k-prefecture-gap は実数の順位) と民生費 (welfare-expenses-squeeze は土木費との逆転) は、問いが違う。新記事の図は指標のキーを持たないので、機械的な照合はできていない。
- 500 本の骨子は、2 指標のキーを両方使う公開記事を機械的に探し、B06-02 と population-density-urbanization、B09-01 と local-tax-regional-gap の 2 件が当たった。題を読むと問いは違う。指標が 1 つの骨子と、キーの一部だけが重なる組は照合していない。

## 検収 (親)

直した13本の審査は、合格7本・要修正6本だった。6本の指摘は親が直し、直した後の審査は受けていない。公開の前に6本の review.md を作り直す。

- 最低賃金の記事は、根拠の無い「地方厚め」の節を外した。徳島県の上昇率は2023年度までなら16番目で、最も高くなったのは2024年度の84円の引き上げによる。
- 地方交付税の記事は、人口の多さを理由にした説明を外した。交付税額と人口の相関係数は約0.04だった。
- 教授の年収の記事は、題から「なぜ」を外し、高等専門学校の教授を含む値だと書いた。

統合案20件の転送は、残す記事の公開後にオーナーが判断する。効果は、転送から28日後に、残す記事の表示回数・掲載順位・クリックを、統合前の2本の合計と週次レビューで比べる。

## 再審査後の処置

審査で要修正になった11本の指摘を処置した。直した稿はすべて `published: false` で、公開していない。直した後の審査は受けていないので、公開の前に11本の review.md を作り直す。下の6本は公開を保留し、残る5本は再審査に合格すれば公開できる。

### 公開を保留する6本 (文の誤りだけを直した)

|slug|直した内容|公開に要る資料と表の番号|
|---|---|---|
|agriculture-output-climate-or-land|題と冒頭を内訳の確認に限り、土地条件の答えではないと書いた。順位の相関0.88が47県の値だと分け、未確認の内訳の断定を削り、図の4品目の値を本文に書いた|国土数値情報の標高・傾斜度 (G04-a) と土地分類、漁業は漁業センサス (政府統計コード00501001。表番号は未確認)|
|foreign-residents-increase-crime-change|「検証できます」を弱め、中央値の範囲を-62.03%から-58.63%に直し、2010年と2019年の相関0.17を併記した|都道府県警察の市区町村別認知件数、在留外国人統計 (国籍×年齢の表。表番号は未確認)、警察庁の犯罪統計|
|foreign-residents-vacant-housing-municipalities|人口の増減をそろえると相関が+0.06になることを冒頭と本文に書き、符号の誤りと例からの一般化を削った|住宅・土地統計調査の空き家の種類別の表と、国勢調査の外国人の住居の種類の表 (どちらも表番号と市区町村の公表区分は未確認)|
|nursery-waiting-children-fertility-rate|結論を沖縄県を除くと成り立つ向き (-0.37、順位-0.33) に直し、市の問いに答えていないと冒頭に書いた|こども家庭庁の保育所等関連状況取りまとめの市区町村別一覧 (表番号は未確認)|
|public-assistance-rate-household-types|「理由の値は見つからない」を「この記事では取り込んでいない」に直し、順位の相関が2022年度の値だと書き、題を世帯の内訳の問いにした|被保護者調査の統計表29-2 (都道府県・指定都市・中核市×保護開始の理由)|
|taxable-income-crime-rate-prefectures|相関の符号の誤りと年度・暦年の混在を直し、昼夜間人口比と密度を引くと-0.01になることを書いた|都道府県警察の市区町村別・罪種別の認知件数。市町村の昼夜間人口比と密度は国勢調査 (表番号は未確認)|

本文に足した+0.06 (空き家)、0.17 (犯罪の2010年と2019年)、-0.33と-0.30〜-0.40 (保育所)、-0.01 (所得と犯罪) は、[growth-analysis の反証の結果](2026-12-26-growth-analysis.md)の値を引いた。出どころを付けて各記事の `analysis-summary.json` の `refutation` に写し、今回は計算し直していない。

### 公開中の記事の差し替え稿3本とほか2本

- barber-beauty-salon-regional-gap は、人口減少や出店を理由にする説明と公衆浴場の段落を削り、題を密度の地域差にした。2010年度の低下は宮城県の値 (315.4所から114.2所) によるもので、宮城県を除く46都道府県の単純平均は327.6所から328.6所だった。推移の図に宮城県の系列を足した。宮城県の値が小さい理由は確かめていない。
- energy-consumption-structure-shift は、題に1人当たりを残し、価格指数を支出と読む文、持ち家率と日照の理由、会社名を削った。裏付けの無い文を含む要点の図 (`energy-summary-findings`) は本文と data から外した。
- pharmacy-count-prefecture-ranking は、相関の節と3つの要因を削り、推移の図に沖縄県の系列を足した。沖縄県は1975〜1988年度が全国1位で、2019〜2023年度が47位だった。
- hokkaido-owner-occupancy-sapporo は、3番目が政令市と特別区を除いた値どうしの順位だと書いた。
- pachinko-shop-density-per-10k-vs-high-school-students-per は、教員1人当たりの生徒数の定義で全面的に書き直した。
