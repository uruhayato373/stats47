---
title: アクセスをどこで取り戻し、どの地域比較を伸ばすか
date: 2026-12-25
domain: site
author: Codex
tasks: [SEARCH-EXISTING-PAGES-01, BLOG-GROWTH-2026-01, REGIONAL-AD-YIELD-01, GA4-FULL-MEASUREMENT-01, CONTENT-WEEK-RELEASE-01, SITE-SEARCH-PRECISION-01, DOCS-GOVERNANCE-GAPS-01, DOCS-CONSOLIDATION-2026-12]
---

# アクセスをどこで取り戻し、どの地域比較を伸ばすか

**最初の編集は「共働き世帯の割合」と「米の収穫量」、新企画は「県内の小中学生の推移」、技術調査は「製造品出荷額の市区町村全国版」から。** 前二つは異なる落ち方の例。学校は伸びた入口、製造業は検索クリックの変化に比べて閲覧減が大きい。最初の作業は検索語・公表時期・現行本文の照合と計測の再現まで。数字の誤りは実験より先に直す。

この提案では、モデルの利用量に上限を置かず、何を全件調べ、どこから読者に届けるかを考える。公開後の観測期間、出典の確認、運営者の判断時間には限りがある。全件の診断と下書きを並行させ、同じ読者が使うページの変更は分ける。以下は提案で、承認済みの作業予定や効果判定は[原票](../../../.claude/todo/backlog.md)と[改善台帳](../../../.claude/todo/improvements.md)を参照。

- **編集担当**は第2・3節、**開発担当**は第4・5節、**運営担当**は第6〜8節から読める。末尾に抽出した268件を掲載した。
- **対象読者**は転居・進学を考える家庭、学校や地域の資料を作る人、統計の出典まで確かめたい人。家計は M、学習・仕事は A、家族での居住選択は R、医療へのアクセスは H。地理の素朴な疑問は分類外。値・比較・出典・読み方を無料で完結させる。継続更新は広告で支え、整形・照合を繰り返す人向けに作業時間を減らす有料データの余地を探る。検索・閲覧・保存から購入意思までは推測しない。再利用、再訪、購入、維持費は別に確かめる。[事業戦略](../../../docs/00_プロジェクト管理/02_事業戦略.md)
- **調査範囲**は12月25日朝のローカルにある共有開発版 `271e6d098a`、本番用 `b52426755a` と記録済みデータ。作業ルートの develop は調査時点で共有版より447コミット遅れていた。リンク先の版が異なるときは `git show 271e6d098a:パス` で確認。公開状態はリリース履歴と記録に基づく。全URLの実配信・現在の検索結果・ログイン画面は今回再取得していない。
- [12月22日の企画](2026-12-22-growth-inventory.md)から状況が変わった。#1481 は記事67本（[公開履歴と照合した内訳](../../improvement/gsc-improvement/improvement-log.md)は新規29・更新38。依頼時の34・33から訂正）、#1488・#1490 は市区町村の人口・産業・通勤等、#1493 は県内版6,420ページ等、#1496 は外部資料の県38・市区町村14指標等を含む。問い14本の紐付けも記録済み。12月25日にランキング解説の作成・是正の原票が閉じた。作成、配信、検索での成果は別々に確認する。以下の全体計測はこれらの変更前である。12/25の共有版 `2341b3e989` で33本の未公開原稿も確認。今回の24案と重なるものを先に照合する。

## 1　どこでアクセスが減ったか

[週次レビュー](../weekly/2026-W50.md)、[GSCの週別記録](../../gsc/history-finalized7d.csv)、[GA4の国内週別記録](../../ga4/history-finalized7d.csv)を使用。検索は10/16〜11/12と11/13〜12/10、国内閲覧は10/18〜11/14と11/15〜12/12。ともに重複しない28日。GSCはサイト全体、GA4は日本。両者を結合して個人の行動とは扱わない。

|指標|前の28日|後の28日|読み方|
|---|---:|---:|---|
|検索表示|711,916|409,347|−42.5%。まず表示を失った検索語・着地先を探す|
|検索クリック|19,931|13,228|−33.6%。平均順位は7.07→7.71|
|検索CTR|2.80%|3.23%|全体では上昇。検索語の構成も変わる|
|国内訪問|32,380|25,107|−22.5%。各期間の確定7日を4回合算|
|国内PV|60,944|46,155|−14,789。1訪問当たり1.882→1.838|
|うち自然検索経由の国内PV|54,035|40,429|減少分の92.0%に相当。Google以外も含む|
|国内ブログPV|12,130|7,835|−4,295。記事→ランキングの遷移は1,020→632|
|国内都道府県ランキングPV|23,766|18,530|−5,236。ランキング間の遷移は3,709→3,150|
|市区町村ランキング全国版PV|5,720|2,814|−2,906。製造品出荷額の1ページで−1,140|
|同じく県内版PV|1,449|2,890|＋1,441。伸びた分野を別に検証|

**訪問減の影響が大きい。** 前期のPV/訪問を固定して訪問数だけ後期に替えると約47,255 PV。差の約13,689 PVが訪問数、残り約1,100 PVが訪問当たりの閲覧数に対応する。順序に依存する算術分解で、原因の断定には使わない。今の訪問数で毎回あと0.1ページ読まれても約2,511 PV増。月10万PVを30日換算で考えると28日約93,333 PV、2ページ/訪問でも約46,667訪問が必要。目標との差の大きさを示す試算である。

**落ちた時期は二つに分ける。** 確定7日でW46→47は表示208,092→99,473、順位7.21→7.39。W47→50は表示99,473→100,598、順位7.39→8.59、クリック3,401→3,125。最初は表示の段差、次は同じ検索語・端末・URLで順位とCTRの変化を追う。検索需要、掲載面、登録、集計、季節、サイト変更を分け、単一の障害や検索側の変更と断定しない。

**使った表**　[GSC前期](../../gsc/snapshots/2026-W46/summary.json)・[後期](../../gsc/snapshots/2026-W50/summary.json)の rolling28d、GA4 [前期](../../ga4/snapshots/2026-W46/content-group.csv)・[後期](../../ga4/snapshots/2026-W50/content-group.csv)の区分別、同じ週の `pages-clean.csv` と `internal-transitions.csv`。市区町村は `/municipalities/ranking/指標` と末尾に県コードがあるものを分けた。チャネル別とページ別には同じ閲覧が含まれる。GSC後期のページ行の合計は13,418クリックでサイト合計と一致しない。見出し付きURLだけで787行、61,859表示あるためページ候補はパス完全一致で照合した。

## 2　今すぐ調べるページと次の判断

|順|対象と証拠|最初の作業|結果で変える判断|
|---|---|---|---|
|1|[共働き世帯割合](https://stats47.jp/ranking/dual-income-household-ratio) 117→20クリック、平均6.99→21.14位|検索語の行き先、全一般世帯を分母にする点、年、類似記事を確認|別ページへ移っていれば役割とリンクを調整。定義違いなら注記と表見出しを直す|
|2|[米の収穫量](https://stats47.jp/blog/rice-harvest-volume-prefecture-gap) 124→38、表示8,110→3,435、順位6.68→7.17|収穫期・公表日を重ね、作付面積、収量、産出額を分離|季節需要が主なら次の公表に合わせ更新。前年同時期が取れなければ仮説のまま|
|3|[製造品出荷額の全国版](https://stats47.jp/municipalities/ranking/manufacturing-shipment-amount) 440→406クリック、国内PV1,835→695、着地590→494訪問、着地後3.85→2.41 PV/訪問|同一ページの条件変更、他ページ移動、再読込を区別。PC比率43.9→33.8%を考慮|計測差なら計測を補正。比較操作が落ちていれば県内版・1事業所当たりへの移動を試す|
|4|[中学生数・宮城県](https://stats47.jp/municipalities/ranking/junior-high-school-students-count/04000) など県内版。中学生数で全県合計124→514クリック、小学生数253→356|伸びた自治体・継続掲載・新規掲載を分ける。集計単位を最初に表示|学校別を求める語は対象外。自治体の変化を求める語なら第3節の教育企画へ|
|5|[准教授年収](https://stats47.jp/ranking/associate-professor-annual-income) 113→218表示、25→3クリック。かつお節・削り節の購入量も350→584表示、29→14クリック|検索語、端末、順位帯が同じ組のクリック率を確認|表示が増えた新しい検索語の違いだけなら現状維持。意図のずれがあれば対象と単位を冒頭に出す|
|6|[村より大きいのは](https://stats47.jp/blog/towns-villages-larger-than-cities) 1,086表示で0クリック|行政区分の疑問と人口逆転の例を分け、最初に短答。根拠と比較表を添える|本文が既に答えていれば重複記事を作らず検索結果との対応を調べる|
|7|[高校2年男子の身長](https://stats47.jp/ranking/avg-height-high-school-2nd-male) 237→121、同題記事も3,267表示|学年・年齢・男女・年度・全国値を表で明確化。記事は分布と読み方へ|県平均から個人の健康や因果を推定する文は外す。2ページ合計で追う|
|8|[地方交付税](https://stats47.jp/ranking/local-allocation-tax-prefecture) 直近の追跡語で152表示・2クリック|都道府県分と市町村分、総額と歳入に占める割合を照合。0と欠測を区別|定義・年が合う相互リンクだけを出す。既存のキーワード施策との重複を避ける|
|9|[外国人住民](https://stats47.jp/blog/foreign-residents-diversity-map) 164→32、順位4.50→4.53|人数、人口比、国籍の多様性のどれを探したか分解|同一順位帯で需要が減っただけなら更新暦に戻す|
|10|[住みやすい県](https://stats47.jp/blog/livable-prefecture-composite-ranking) 195→31、[自動車](https://stats47.jp/blog/automotive-industry-transformation-map) 450→80|直近の改稿前後を分離。前者は配点と分母、後者は完成車・部品・製造業全体の役割を確認|観測期間がそろうまで大幅な再改稿を保留。銭湯と市町村数も12/14の題名変更を先に評価|

8番と住みやすさの補足には `271e6d098a` の `data/seo/rank-history/2026-12-24.json`（12/15〜21の追跡対象のみ）を使った。「住みやすい県ランキング」167表示・1クリック、「国宝が10以上ある県」99表示・0クリック。この少数の追跡結果を全サイトの直近値へ外挿しない。[12/19の検索候補](../../search-growth/candidates.json)は3,763件で、順位2,424・CTR340・クロール済み未登録49・計測不足950。判定に必要な入力が欠ける行を編集件数に含めない。

### 既存の指標定義を使った冒頭案

すでに同じ情報が読める場合は重ねて掲載しない。とくにスマホで値と定義を一緒に確認できるかを点検する。

- **共働き**　「この表は、一般世帯全体のうち、夫婦ともに働いている世帯の割合を示します。単身世帯も分母に含みます。」表の近くに「夫婦のいる世帯に限るとどうなるか」を置く。分母の違う表がそろわなければ計算方法だけ説明する。[指標定義](../../metrics/dual-income-household-ratio.ts)
- **米**　「どこで多くとれるかは収穫量、同じ広さでどれだけとれるかは10a当たりの収量で比較できます。」年産を固定し、収穫量上位と単位面積当たりの上位がどこまで重なるかを表で示す。[水稲の対象範囲](../../metrics/rice-harvest-volume.ts)
- **製造業**　「この市の出荷額が大きいのは、事業所が多いからでしょうか。1事業所当たりの金額も比べてみましょう。」同じ年の値をそろえた地域だけにリンクを出す。労働生産性とは区別する。

## 3　記事と統計の拡充

**最初の新企画案**　「県内で中学生が減っても、1校当たりの人数が増えた市はあるか」。学校数と生徒数を同じ設置主体・学校種・境界・年度でそろえる。①県内表から該当市を選ぶ ②生徒数と学校数の推移を見る ③1校当たりの変化を確かめる、という1記事と比較表で試す。校数ゼロ・学校統合・市町村合併は別扱い。学校別や学級規模の値と混同しない。比較不能なら「生徒数の増減」に絞る。既存の児童数・生徒数記事と[教育の問い](../../content/issues.json) E07・E07-1 を照合し、同じ答えがある場合は加筆に切り替える。

[中学校生徒数](../../metrics/junior-high-school-students-count.ts)と[中学校数](../../metrics/junior-high-school-count.ts)はともに市区町村に対応し、定義上の年は1975〜2024年。まず2019・2024年の両方が実際にそろう市を数え、各年で生徒数を校数で割る。生徒数が減少し、1校当たりが増加した市の数と比較可能だった市の総数を併記する。原表に戻って両年の範囲を確認するまで結果は書かない。

県内版の小中2指標で870/1,452クリック。増加806件のうち493件を占める。ただし前期には初回公開前の日も入る。県内版で両期間に行のある354 URLは646→984クリック、後期だけの1,823 URLは468クリック。新規掲載・観測日数・時期の影響があり、教育分野全般への効果は未確定。12/24の追加分の成果でもない。

### 編集会議にかける24案

上から試す。最初の3分野は観測された関心に近い。個別企画の需要は未検証。参照型は表・既存記事、教科書型は定義と使い方、論文型は問いと検証、ノウハウ型は作業の再現を中心にする。[4型の定義](../../content/content-types.json)と[問いの紐付け](../../content/issue-links.json)を使い、新規URLは目的を分けられる場合だけにする。

|分野|参照型・既存表の拡充|教科書型・既存記事の改稿|論文型・新規検証の候補|ノウハウ型・再訪や引用のきっかけ|
|---|---|---|---|---|
|学校・子育て|県内の小学生・中学生の5年変化|1校当たりと1学級当たりの違い|生徒数減と学校規模拡大は両立するか|学校基本調査から地元の推移をグラフにする|
|産業・仕事|出荷額総額と1事業所当たりの順位差|出荷額・付加価値額・従業者数の読み分け|同じ工業都市でも雇用の集中度は違うか|工場候補地を3市選び、同じ年で比較する|
|暮らし・家計|米・パン・麺の数量と支出額|家計調査の県庁所在市と県全体の違い|支出増のうち数量と購入単価が占める分はどれだけか|表計算で金額・数量・単位をそろえる|
|地方財政|交付税の総額・1人当たり・歳入比|不交付と欠測、普通と特別の区別|同規模の自治体で経常経費の構成はどう違うか|決算カードから比較表を作る|
|観光・文化|国宝10件以上の県と指定区分|訪問者数、延べ宿泊、旅行消費単価の違い|宿泊が増えた県と消費総額が伸びた県は同じか|季節別の県比較を資料に引用する|
|移住・交通・地図|通勤先上位と昼夜間人口比|直線距離と移動時間の違い|将来人口が減る地区と駅勢圏の重なりはどう変わるか|地図に地元の施設を重ね、出典付きで共有する|

### 量を増やしても品質を保つ作業

1. **全記事の棚卸し**。公開本文、図、表、FAQ、見出し、OGP、ダウンロードの年・単位・対象地域を突合。`data/blog/stale-data-years.md` は12/11生成なので更新後に再抽出。歴史比較の固定年は理由を残す。
2. **全指標の定義検査**。男女・年齢・公私・対象世帯・従業者規模・暦年と年度を定義から取り出し、見出しと本文で省略された限定を列挙。母数の違う率、秘匿、外れ値、同率、分母ゼロ、政令市と区の二重計上を試験する。
3. **再計算と反証**。主要な主張ごとに原表、抽出条件、計算、除外地域を結ぶ。全国値と県平均の違い、絶対数と人口比、別年・外れ値除外で結論が変わるかを確認。相関に原因を付けない。根拠のない説明は配信拡大より先に是正する。
4. **検索意図の重なり**。12/22の主指標重複122組のうち統合候補9組を本文と検索語で再比較。総数と割合、県と市、時系列と当年は分ける。固有の図や引用先が残るなら維持。統合する場合のみ旧URL・内部リンク・サイトマップを同時に検証。
5. **毎回の公表を再訪理由にする**。公表暦から更新対象の図・記事・地図・note・SNSを逆引き。前年から何が変わったか、定義変更があるかを先に示す。訂正と年次更新の記録を分ける。
6. **データ源を増やす**。e-Stat、行政の公表表、オープンデータ、GISを地域単位・時点・欠落・更新頻度で比較。通勤、産業、学校、家計、人口の順に未収録の内訳を特定。全国一律に比較できない地域限定調査は対象を明示する。
7. **地図の深掘り**。既存の車なし・医療・通学・雪・浸水の5題は追加公開前に利用状況を確認。地図の入力版、空間演算、県別途中結果、総数の一致、配布権限までつながる場合に限定。閲覧、操作、保存、データの再配布を区別。
8. **公開後の採否**。新規と改稿を分ける。公開後28日と56日で、非ゼロ記事率・中央値・合計クリック・参照先への遷移・工数を同じ分野の未変更群と比較。単発の大当たりを平均だけで横展開しない。

## 4　検索から入って比較を終えるまで

|場面|試す変更|観測する行動|
|---|---|---|
|検索結果|対象、地域、年、単位のうち誤解を生むものを題名と要約で明示。記事の答えと図の見出しを一致させる|同一検索語・端末・順位帯の表示、クリック、CTR|
|ランキング冒頭|1位と数値、全国の目安、自分の県の位置を小さな領域にまとめる。上に広告・長文が重ならないようにする|値を見つける時間、県選択、表到達|
|比較表|見出しと地域名を固定。自県・隣県の強調、同率・欠測の注釈、選択した地域だけの比較を用意|2地域比較の完了、横スクロール、操作取消|
|県内ランキング|既存の同分野リンクを活用し、表の直後に1件だけ「この県の小学生数も見る」等を試す|同じ県の別指標への実遷移、戻る操作|
|市区町村全国版|全国→県内→市町村詳細の往復で年、選択、スクロール位置を復元。上位表と全件検索を区別|目的地域の発見、条件解除、比較完了|
|ブログ|要点の直後に根拠表へのリンクを1件。麺類は品目ごとの購入量、子育ては選んだ県の比較につなぐ|麺類の着地258訪問・1.25 PV/訪問を起点に遷移と読了を併記|
|サイト内検索|既存の一致度フィルタに地域名・指標・単位・同義語の判定を追加。「製造品出荷額 市区町村」「一人暮らし 家賃 東京」などを固定試験|上位3件の適合、0件、再検索、到達。検索→ランキング745→801件を維持|
|検索0件|誤字、地域未対応、対象年なしを分け、近い統計か上位地域を提示。匿名集計できる頻出語を企画候補にする|0件からの回復と新しい需要の発見|
|県・市の概要|基本値、変化、県内位置、出典を先に。詳細は県×テーマ、比較、市の表に振り分ける|地域を保った遷移、同じ図の重複|
|テーマ・調査|テーマは意思決定の問いごとに章を整理。調査は対象・取得時点・用語・関連統計の案内に集中|テーマ内の指標切替、調査→表の到達|
|トップ・一覧|地域から探す、指標名から探す、最近変わった値の3経路を試す。更新日だけの並びを再検討|入口別の目的到達、検索への戻り|
|地図と図表|地図の選択を表に反映。タップ、キーボード、色以外の強調、暗色、読み上げ用表を併設|選択成功、地図なしでも同じ問いに答えられるか|
|引用・共有|統計名・対象・年・出典・URLの一括コピー、表への直接リンク、印刷用の注記を整える。共有先で条件を再現|コピー、共有先での再現、ダウンロード成功|
|再訪|希望者だけ端末に直近3比較を保存。消去・無効化可能にする。更新分だけの一覧や既存フィードから再開|7日・28日再訪、保存条件からの再開。追跡不能は欠測|
|エラー|改称・統合先は対応の取れるものだけ案内。値なし、取得失敗、対象外を区別。1図が失敗しても本文・表を残す|無効リンク、再試行、表示不能件数|

既存の[サイト横断調査](2026-12-21-site-navigation.md)と[情報設計](../../../docs/01_技術設計/03_情報設計.md)を再利用。記事→ランキングは記事PV比で8.41%→8.07%。絶対数減の一部は入口減で説明できる。無理にページを分けてクリックを増やさず、1ページで答えが得られた場合も成功に含める。

## 5　コード、速度、検索登録、運用基盤

### 変更順と検証方法

|対象|コードを読んで分かったことと変更案|通過条件|
|---|---|---|
|閲覧計測|`PageViewTracker.tsx` はパスと検索条件を監視し、`apps/web/src/lib/analytics/pageview.ts` は `pv_trigger` を送る。既存の設定・登録状況を確認し、初回・別ページ・条件変更で週別に分ける|初回、並べ替え、県変更、戻る、共有URLの再読込でイベント件数と参照元が期待どおり。過去分を推計で補わない|
|製造業の全国版|`MunicipalityRankingExplorer.tsx` は全件表を動的に読む。初期上位表、全件の読み込み、検索、県選択、失敗時の再試行を個別に計時|スマホとPCで同じ市を見つけられ、検索途中の失敗や表示重複がない|
|関連指標|`NeighborMunicipalityRankings.tsx` は既に最大6件・公開対象の県を考慮。既存の `municipality_related` を使い、本文内とサイド欄を区別して位置を試す|県を保ったリンクだけが出る。表示・クリック・遷移先PVが照合できる|
|テーマ|`ThemeMetricsDashboard.tsx` 794行、`MetricSwitcherPanel.tsx` 664行。値の整形・出典・系列選択をテスト可能な関数へ分離。既存の一括取得で同じ年次系列を二重取得していないか確認|通信数・初期JS・長い処理・切替時間が改善する変更だけを性能改善として採用|
|図と地図|初期HTMLの値・説明・表を保ち、画面外の操作用コードや地図境界は必要時に取得。描画枠を確保し、タブを戻したときの再計算を計測|初回描画、アンカー直行、印刷、キーボード、JS失敗時の表を比較|
|ブログ描画|`md-content.tsx` の図・表・出典を共通表示へ寄せる。見出しIDと旧アンカーを維持。先頭画像と後続図で読み込み順を分ける|図の年と本文の一致、暗色、リンク、読了イベントの回帰なし|
|デザイン部品|公開サイトと管理用で単位・桁・欠測・増減・出典・読み込み状態の表現をそろえる。共通部品を先に検索してから統合|0と欠測の誤表示なし。幅320・390・768・1280、明暗、拡大時に値を読める|
|R2とキャッシュ|画面別に取得キー、バイト数、遅い順、再取得を記録。必要列だけの派生データ、並列取得、共通読み込みを順に試す|更新直後に旧年と新年が混ざらず、欠測時にも空の成功応答を返さない|
|配信コスト|キャッシュ命中・応答時間の上位遅延・Workers CPUをURL型別に見る。更新した対象だけを再生成し、代表URLの新旧を読戻す|費用、エラー率、鮮度を同時に確認。生成物は直接編集しない|
|CIと事故検出|小規模な変更は影響範囲のテスト、共通部品は全呼び出しの契約、公開時は代表URL、定期で全件を検証|比較ページのように一部の図の例外が全体に伝播する事象を再現テストで止める|

[12/18のモバイル計測](../../psi/LATEST.md)では日照時間のLCP 4.219秒、TBT 841ms、東京4.808秒・1,563ms、大阪6.001秒・301ms。県一覧は1.052秒。遅い3画面と速い一覧の最大描画要素、フォント、画像、初期データ、広告、JS処理を同じ条件で複数回比較。要素特定前の一括遅延読み込みを避ける。実利用者の値とラボ値を分け、中央値、遅い側、操作後のレイアウトずれも記録する。

### 技術SEOの全件検査

1. **URL母集団を固定**。12/24版のブログ1,011、県ランキング候補5,253、市区町村全国745、県内32,787を別管理。後二つは `packages/data-configs/src/geo-scope` の公開キーと県別可否を47県に適用した件数。これらは配信設定上の件数。個別の登録・表示の有無は別途確認する。
2. **公開日をそろえて比較**。県内版は初回10、追加90、461、159指標で区分。初回200、サイトマップ掲載、初回表示、初クリック、28日・56日の到達率を表にする。公開前の日を0として割らない。少数の掲載例は同じ分野・同じ経過日の標本と照合。
3. **サイトマップと本体の突合**。[提出分の記録](../../gsc/coverage-submitted-history.csv)は12/19に登録8,447、未登録1,105。その中には意図的な除外もあり、12/24の公開母数には適用しない。発見のみ432、クロール済み97、404が35、5xxが5、転送エラー3を現行の掲載意図とHTTPで再分類。意図した終了URLを一律復活させない。
4. **リンクの到達性**。ホーム・分類・県・記事からの最短クリック数、孤立、1つの巨大一覧にしかないURL、相互参照の偏りを全件計算。学校・製造業から、実際に関連する親ページの本文にリンクを戻す。未公開地域、無効年、転送連鎖も検査。
5. **重複と品質**。クエリ、見出し、旧名、廃止指標、正規URL、robots、noindex、サイトマップの矛盾を検出。主指標が同じでも、対象地域や問いが違えば保持する。空の表・同じ順位・説明の使い回し・表示値と構造化データの不一致を抽出。
6. **情報の再利用**。ページの主要な値をHTMLで読み取れ、引用されたときに単位・年・対象・一次資料に戻れるかを試す。Dataset、パンくず、記事の日付と実体を照合。AI経由も参照元・着地・再訪で追い、引用や順位の上昇を前提にしない。
7. **障害の検知**。リリースごとに代表経路の応答、値、見出し、正規URLを差分比較。大量消失、エラー、古い配信、誤った公開が出たら拡大を止め、直前に変更した層だけを戻す。頻繁な再送信や一括noindexは初手にしない。

## 6　管理画面と文書をどう統合するか

[既存の管理画面](../../../apps/admin/README.md)は `app/**/page.tsx` が72ファイル。動的経路を含むため画面の利用数とは異なる。[12/20の整理](2026-12-20-admin-decisions.md)でホームと8領域がすでにある。既存URLを維持し、左メニューの上部に次の5つの作業入口を置く案を試す。`apps/admin/lib/nav-registry.ts` で定義し、下部から全領域にも入れるようにする。

|入口|既存の画面をどうつなぐか|初期表示で決めること|
|---|---|---|
|今日の判断|ホーム、`/plan/status`、`/strategy/effects`、`/ops/quality`|計測遅延、公開失敗、判定期限、今日の3件。各行から原票へ|
|アクセスを調べる|`/site/page-audit`、`/site/index-coverage`、`/strategy/revenue`|表示減・順位低下・CTR・着地後失速・計測不足を別フィルタに。前後の期間・母数・国を固定|
|記事とデータを作る|`/site/questions`、`/site/blog`、`/site/rankings`、`/site/municipality-rankings`、`/data/assets`|問いから既存ページ、原表、未使用指標、重複、品質を1行で追う|
|公開と配信を確かめる|`/site/queues`、`/channel/status`、`/ops/workflows`|下書き、審査、配信データ、アプリ反映、実際の応答を分離。承認は担当画面で行う|
|結果を残す|`/plan/reviews/analyses`、週報、`/strategy/effects`、`/docs`|変更日、対照、判定可能日、採否の根拠、次の検証。類似施策を再提案する前に過去を表示|

**実装の順序**

1. ホームの `components/home/decisions.tsx` から「製造品出荷額の全国版」を一つ選び、比較期間とページを保ったまま詳細、原票、根拠へ行ける試作を作る。対象URLの検索や別タブでの再入力を減らす。
2. `lib/search-growth.ts`、`lib/kpi-period.ts` と既存のサーバー読み取り処理を使い、同じ集計を各画面が再計算する箇所を検出。生成日時、実際の対象期間、国内・全世界、件数、欠測理由を共通表示。候補の作成週W51と入力のW50を同一視しない。
3. 一覧と詳細に同じフィルタを引き継ぐ。影響の大きい順、今日判断可能な順を切り替える。合計と内訳が合わない場合に差分と未照合件数を出す。候補の一括承認や外部送信機能をこの画面に増やさない。
4. `components/content/media-workspace.tsx` は1,660行。記事編集、画像編集、一覧の選択状態を順に切り離し、保存・取消・未保存警告・権限を回帰テスト。表と状態表示は既存の `admin-ui` を使う。
5. 「減ったURLを特定」「変更済みか確認」「いつ判断できるか特定」の3課題で、現状と試作の所要時間、開いた画面数、誤判断を比較。操作が増えた入口は戻す。削減した画面数を成功指標にしない。

### 文書・手順・自動化

調査時点の追跡対象は `docs/` 配下のMarkdown 79、`.claude/skills/` 内の SKILL.md 163、rules 45、agents のMarkdown 60（一覧も含む）。整理は内容が重なるところから行う。

|問題|統合案|確認方法|
|---|---|---|
|古い指示が現行仕様のように見える|例として `indexable-ranking-keys.ts` 冒頭の約338件という説明と現行の `url-policy.ts`、`sitemap-ranking-keys.ts` を照合。必要なら生成元の説明を訂正|生成後に説明と出力の検査。生成済みファイルへ直接書かない|
|同じ作業に複数の入口がある|`docs/INDEX.md` を目的別に引けるようにし、戦略、情報設計、運用、計測、障害対応の参照先を明示|初見で更新先と検証手順を引けるか|
|計画と実績が混ざる|戦略は判断基準、月次は重点、週次は作業、原票は状態、分析は採否の理由、実測は取得元に限定。画面は原典から描画|完了観測があるのに古い承認待ちが残る行を抽出し、実配信を照合してから整理|
|規約・手順・記憶が重複する|規約に制約、スキルに再現手順、担当定義に入出力と権限、記憶に例外と再発防止。類似文を全件比較し、相違点を人が裁定|同じテーマで矛盾する指示、孤立ファイル、参照切れを再走査|
|監査が古い|日付、対象件数、入力、再生成コマンド、担当を表示。古い監査は参考扱いにし、欠測は空欄と理由で示す|現行1,011記事と12/11監査974記事の差を隠さない|
|分析が再利用されない|管理画面で原票ID・URL・指標・問いから過去の判断を逆引きし、前提が変わった点だけ再調査|同じ欠陥の再発、二重起票、結論を探す時間を測る|
|運用負荷が広がる|定期実行の重複、利用先のない画像、同じ収集の再試行、廃止済み領域の依存を一覧化。呼び出し元と復旧方法を確認して整理|実行時間、再実行回数、公開待ち、保守時間を計測。権限・承認・検査は維持|

文書移動時は参照元を同時更新し、`npm run docs:fix` と `npm run docs:check` を実行する。共通方針の配布版は改変しない。新しい常設DBや独立した進捗表を増やさず、Gitの台帳とR2の配信データ、既存の記録から読む。

## 7　検索以外の入口と再訪

[国内の参照元](../../ga4/snapshots/2026-W50/referral-sources.csv)では note.com が354訪問・941 PV（前期323訪問・791 PV）、t.co が63訪問・78 PV。これは各媒体全体の寄与を網羅しない。チャネル全体の国内PVは自然検索40,429、直接3,517、参照1,391、AI Assistant 652、Organic Social 107など。各種の集計を足し合わせない。

|提案|小さく始める内容|拡大・停止の判断材料|
|---|---|---|
|noteから比較へ|既存の流入記事から1つ選び、図の直後に地元で同じ表を開けるリンクを置く。媒体別UTMと着地先を固定|送客、比較・保存までの到達、作業時間。note内閲覧だけで拡大しない|
|XとInstagram|既存の予約・送客試験を先に評価。小中学生数または家計で「総数と1人当たりの違い」を1図にし、遷移先の答えを合わせる|投稿別の国内着地、プロフィール経由、比較操作。反応と流入は別集計|
|学校・図書館向け|地元の人口・学校・産業の比較を印刷できる授業用見本と、出典を確かめる問いを既存記事に付ける|教育系参照元と印刷・DL。利用者の属性は推定しない|
|自治体・地域メディア向け|年度・定義・更新日付きの地域別図表、訂正窓口、引用例、元表へのリンクをそろえる|引用元ドメイン、参照流入、継続利用。個別連絡は承認後|
|調査発表|学校規模の変化などについて手法・除外・想定と逆の例まで載せ、地域側で再計算できる表を添える|独立した引用、指名検索、図表の再利用。話題性だけで因果を主張しない|
|共有リンクと埋め込み|まず軽量な図の引用リンクと画像保存。利用があれば出典・更新日を保持する埋め込みを検討|再利用、サイトへの戻り、配信コスト、利用条件|
|更新通知|更新一覧やRSSで対象の県・指標を追う導線を試す。希望が確認できてから個別通知を検討|通知経由の再訪、利用停止、更新漏れ。登録を閲覧条件にしない|
|他の検索・AI経由|検索エンジン別の着地の差を集計。画像の説明、出典、目次、短い定義が単独で読めるか確認|国内着地、名前での再検索、資料利用。回答画面の引用回数は未計測なら空欄|
|読者への聞き取り|「何を比較したかったか」「最後にどの作業が残ったか」を任意で聞ける案を作る。生の検索語や個人情報を保存しない|繰り返し現れる利用場面、離脱点、手作業の時間。仮想読者の回答は需要に数えない|
|広告との両立|広告の有無・端末別に、答えが隠れる、図が動く、閉じる操作と誤タップが重なる箇所を確認|国内閲覧、操作、読了、広告表示・収益を同じ条件で比較。異なる国範囲の単価を混ぜない|

試す順は既存のnote、教育・資料利用、更新通知。SNSは今ある試験と重ねない。広告追加、全記事の有料誘導、未検証の有料集客、撤退済み媒体の再開は今回の優先対象から外す。

## 8　実行順と進め方

12/25追記　[3日間の実行手順](../../../.claude/prompts/local/stats47-traffic-3d.md)を優先する。以下は当初の比較用の計画。実公開後の観測日数は維持する。モデルでの並行調査に上限を設けず、対象URL、観測期間、配信操作が競合する作業は分ける。

|時期|成果物と着手順|進める条件と止める条件|
|---|---|---|
|当日〜2日|①計測の最新週・欠落・既存実験を照合 ②付録の候補に公開日と検索語を付与 ③全国版の計測再現 ④教育企画の原表確認|取得日と対象期間が分かり、変更済みURLを分離できる。計測欠落は測定の復旧へ|
|3〜7日|共働き・米・准教授等の現行本文を精読。学校の試作1本、冒頭の数値と出典の部品、管理画面の詳細遷移をローカルで試作|対照と主指標を変更前に定める。数値不一致や既存施策との重複があれば保留|
|2〜4週|分野の異なる少数ページで試し、表示・リンク・速度・広告の事故を確認。全件の図と本文を再照合し、更新時期を決める|7日は到達・配信、14日は中間確認。公開直後の順位だけで勝敗を決めない|
|5〜8週|28日経過した記事と県内版を未変更群と比較。検索の改善、地域内の比較、note送客を別々に判定|同じ地域・分野のページ合計で移動分を控除。十分な観測がなければ保留。悪化した共通部品は戻す|
|9〜12週|56日観測ができた案だけを同じ型へ展開。全分野の未利用データと次回公表を突合。文書と管理画面の旧導線は利用状況を確認して統合|クリック・国内PV・比較完了・運用時間のどれが変わったか説明できること。継続費と品質を再確認|

**同時にできる調査**　①全URLの正規化・リンクグラフ ②全記事の出典・図・年次 ③県内版の公開時期別集計 ④未使用の原表と問いの突合 ⑤共通部品の依存・速度・アクセシビリティ ⑥全管理画面の操作重複 ⑦文書・手順・記憶の重複 ⑧既存note・投稿ごとの送客。数え上げ、再集計、差分、再試行はコードで処理する。モデルの時間は、同じ検索意図か、統計の比較が成立するか、別の説明で結論が崩れないか、読者に答えが伝わるかの検討に充てる。

**判断の単位**　URL単独と、同じ問いのブログ＋県表＋市区町村表の両方を追う。前後は重ならない同じ長さ、公開からの経過日、検索規模、順位帯、地域、端末、季節を合わせる。変更群の前後差から同規模の未変更群の前後差を引く。変更・再公開・広告実験が重なる群は別表示。新規ページは早期の類似公開群と比べる。実際の判定は既存の判定基準に従い、数値を達成目標に後付けしない。

**採用を見送る案**　同じ質問の県別記事を47本ずつ生成、全タイトルの同日変更、クリック0だけを根拠に削除、全画面の一括刷新、行数だけを理由にした部品分割、記事を分割してPVを増やす施策。読者の目的に差がある、実測で欠陥がある、変更を戻せる、という条件がそろった部分から再検討する。

## 付録　点検する268件

### 抽出の再現と注意点

`271e6d098a` の `apps/web/src/config/` にある `sitemap-blog-entries.ts`、`sitemap-ranking-keys.ts`、`sitemap-ranking-lastmod.ts` を [前期のページ別CSV](../../gsc/snapshots/2026-W46/pages.csv) と [後期のCSV](../../gsc/snapshots/2026-W50/pages.csv) にパス完全一致で結合。以下の上から最初に該当する行に1回だけ振り分けた。しきい値は今回の点検用の仮置き。検索改善の合否には使わない。

|分類|記事|県ランキング|
|---|---:|---:|
|最終変更日が12/10より後で再照合を優先|88|2,845|
|後期の完全一致行なし|123|483|
|A　両期間に行があり10クリック以上減少|69|108|
|B　後期300表示以上、CTR 1.5%未満、平均12位以内|16|6|
|C　後期100表示以上、平均8〜20位|42|27|
|残りのうち10クリック以上|34|64|
|残りのうち1〜9クリック|319|770|
|残りのうち0クリック|320|950|
|合計|1,011|5,253|

記事の変更日は更新日または公開日、ランキングの日付は観測値ファイルの変更日。タイトル・解説・共通部品の変更を完全には捕捉できない。**A〜Cの計268件は手元で点検する対象で、変更を推奨する件数ではない**。例えば銭湯と市町村数は別途変更済み。原票・本番反映日・実験を再照合する。Aは合計6,153→2,093クリック。減った4,060クリックは選択した行の差であり、回復見込みではない。

|付録の区分|件数|最初の確認|
|---|---:|---|
|A1 表示減・順位差が絶対値で1以内|98|季節、検索語、他ページへの移動。減少2,350クリック|
|A2 表示減・平均順位が2以上悪化|32|競合する自サイトのページ、定義、検索語のずれ、リンク、登録|
|A3 表示維持または増加|8|順位帯と端末を固定したときのCTR。表示条件を優先して分類|
|A4 その他の表示減|39|検索語別の前後と時期を確認|
|B 低CTR|22|読者が知りたい対象・年・単位を答えているか|
|C 平均8〜20位|69|既存の関連ページから到達できるか、比較表で疑問を解決できるか|

表のクリック・表示・平均順位は前期→後期。空欄相当の「—」は一致行なし。Aはクリック減の大きい順、B・Cは後期表示の多い順。リンク先は12/24の設定に基づく。

### A1　表示減・順位ほぼ同じ（98件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[記事・foreign-residents-diversity-map](https://stats47.jp/blog/foreign-residents-diversity-map)|164→32|3405→1345|4.5→4.53|
|[県表・avg-height-high-school-2nd-male](https://stats47.jp/ranking/avg-height-high-school-2nd-male)|237→121|7460→5156|5.99→6.63|
|[記事・rice-harvest-volume-prefecture-gap](https://stats47.jp/blog/rice-harvest-volume-prefecture-gap)|124→38|8110→3435|6.68→7.17|
|[記事・academic-achievement-test-prefecture-ranking](https://stats47.jp/blog/academic-achievement-test-prefecture-ranking)|131→47|5445→1769|6.52→7.31|
|[県表・police-officer-count](https://stats47.jp/ranking/police-officer-count)|95→27|2210→887|4.86→5.54|
|[記事・alcohol-prefecture-map](https://stats47.jp/blog/alcohol-prefecture-map)|139→74|1960→1046|4.92→4.48|
|[記事・annual-precipitation-rainy-season-gap](https://stats47.jp/blog/annual-precipitation-rainy-season-gap)|88→32|5083→1212|7.42→8.41|
|[県表・specific-health-checkup-participation-rate](https://stats47.jp/ranking/specific-health-checkup-participation-rate)|118→67|1139→681|5.74→5.47|
|[県表・raw-milk-production](https://stats47.jp/ranking/raw-milk-production)|57→11|2177→668|5.33→5.24|
|[記事・frozen-gyoza-spending-prefecture-gap](https://stats47.jp/blog/frozen-gyoza-spending-prefecture-gap)|51→8|2412→1169|6.65→6.08|
|[記事・suicide-rate-aging-nexus](https://stats47.jp/blog/suicide-rate-aging-nexus)|67→24|2767→1022|7.49→7.95|
|[県表・dining-out-consumption-expenditure](https://stats47.jp/ranking/dining-out-consumption-expenditure)|77→34|501→418|4.05→4.96|
|[県表・sleep-avg-time-female](https://stats47.jp/ranking/sleep-avg-time-female)|46→5|363→68|7.58→8.49|
|[記事・sports-urban-paradox](https://stats47.jp/blog/sports-urban-paradox)|59→20|1200→500|5.62→6.23|
|[県表・sugar-consumption-quantity](https://stats47.jp/ranking/sugar-consumption-quantity)|39→4|712→203|5.46→4.92|
|[県表・milk-consumption-quantity](https://stats47.jp/ranking/milk-consumption-quantity)|37→3|382→239|4.7→5.36|
|[記事・konnyaku-expenditure-ranking](https://stats47.jp/blog/konnyaku-expenditure-ranking)|50→17|1086→357|6.26→6.68|
|[記事・wheat-flour-consumption-prefecture](https://stats47.jp/blog/wheat-flour-consumption-prefecture)|64→31|758→538|4.59→4.51|
|[県表・pachinko-shop-density-per-10k](https://stats47.jp/ranking/pachinko-shop-density-per-10k)|89→56|2478→1198|6.12→6.66|
|[記事・households-on-public-assistance-per-1000-prefecture-gap](https://stats47.jp/blog/households-on-public-assistance-per-1000-prefecture-gap)|46→14|2243→653|7.62→8.44|
|[県表・elementary-school-children-count](https://stats47.jp/ranking/elementary-school-children-count)|52→23|2073→1295|7.06→8.02|
|[記事・energy-infrastructure-gas-electricity](https://stats47.jp/blog/energy-infrastructure-gas-electricity)|38→10|936→545|7.32→7.36|
|[記事・local-tax-revenue-gap](https://stats47.jp/blog/local-tax-revenue-gap)|57→29|1683→1291|6.59→7.54|
|[記事・prefecture-population-city-concentration](https://stats47.jp/blog/prefecture-population-city-concentration)|36→9|927→523|7.66→7.49|
|[県表・confectionery-consumption-expenditure](https://stats47.jp/ranking/confectionery-consumption-expenditure)|28→1|366→73|5.6→5.82|
|[県表・foreign-worker-count](https://stats47.jp/ranking/foreign-worker-count)|40→13|750→399|3.99→4.64|
|[県表・rice-consumption-quantity](https://stats47.jp/ranking/rice-consumption-quantity)|124→97|1414→857|4.96→4.8|
|[記事・self-financing-ratio-prefecture-gap](https://stats47.jp/blog/self-financing-ratio-prefecture-gap)|47→21|2173→1005|5.35→5.95|
|[県表・manufacturing-establishments](https://stats47.jp/ranking/manufacturing-establishments)|49→23|1113→773|5.55→6.2|
|[県表・meal-avg-time-male](https://stats47.jp/ranking/meal-avg-time-male)|26→0|215→29|5.57→5.45|
|[記事・household-structure-transformation](https://stats47.jp/blog/household-structure-transformation)|38→13|1307→659|6.94→6.29|
|[県表・kerosene-consumption-quantity](https://stats47.jp/ranking/kerosene-consumption-quantity)|51→26|481→266|4.64→4.15|
|[県表・food-manufacturing-establishments](https://stats47.jp/ranking/food-manufacturing-establishments)|32→9|1256→482|4.79→5.13|
|[記事・mobile-contracts-over-population](https://stats47.jp/blog/mobile-contracts-over-population)|31→10|776→311|7.46→8.19|
|[県表・miso-consumption-quantity](https://stats47.jp/ranking/miso-consumption-quantity)|53→32|614→362|4.1→3.69|
|[県表・sauce-consumption-quantity](https://stats47.jp/ranking/sauce-consumption-quantity)|31→10|374→163|4.6→3.96|
|[県表・soba-udon-dining-consumption-expenditure](https://stats47.jp/ranking/soba-udon-dining-consumption-expenditure)|53→32|1008→601|4.35→5.34|
|[記事・future-population-tokyo-paradox](https://stats47.jp/blog/future-population-tokyo-paradox)|22→3|825→262|7.51→8.16|
|[記事・green-tea-consumption-quantity](https://stats47.jp/blog/green-tea-consumption-quantity)|21→2|390→98|5.89→6.11|
|[県表・green-tea-consumption-quantity](https://stats47.jp/ranking/green-tea-consumption-quantity)|52→33|617→344|4.27→4.11|
|[県表・health-checkup-breakfast-skipping-rate](https://stats47.jp/ranking/health-checkup-breakfast-skipping-rate)|30→11|158→137|4.21→3.87|
|[県表・toilet-paper-consumption-expenditure](https://stats47.jp/ranking/toilet-paper-consumption-expenditure)|33→14|464→246|5.13→4.28|
|[記事・marriage-unmarried-crisis](https://stats47.jp/blog/marriage-unmarried-crisis)|26→8|1373→377|7.47→7.53|
|[県表・beer-consumption-quantity](https://stats47.jp/ranking/beer-consumption-quantity)|19→1|249→36|7.34→7.97|
|[県表・coffee-consumption-quantity](https://stats47.jp/ranking/coffee-consumption-quantity)|31→13|631→248|5.1→4.21|
|[県表・drinking-out-consumption-expenditure](https://stats47.jp/ranking/drinking-out-consumption-expenditure)|27→9|125→62|5.14→5.18|
|[県表・hobby-participation-rate-reading](https://stats47.jp/ranking/hobby-participation-rate-reading)|22→4|230→87|5.32→5.92|
|[記事・avg-salary-police-prefecture-prefecture-gap](https://stats47.jp/blog/avg-salary-police-prefecture-prefecture-gap)|61→44|1303→920|6.3→7.04|
|[記事・chocolate-expenditure-ranking](https://stats47.jp/blog/chocolate-expenditure-ranking)|32→15|851→504|5.36→4.43|
|[県表・designated-difficult-disease](https://stats47.jp/ranking/designated-difficult-disease)|30→13|849→325|7.74→7.88|
|[県表・average-age-of-first-marriage-wife](https://stats47.jp/ranking/average-age-of-first-marriage-wife)|22→6|495→228|6.66→6.23|
|[県表・cheese-consumption-quantity](https://stats47.jp/ranking/cheese-consumption-quantity)|28→12|501→255|4.73→4.08|
|[県表・cup-noodles-consumption-quantity](https://stats47.jp/ranking/cup-noodles-consumption-quantity)|37→21|641→426|4.96→4.26|
|[記事・avg-height-high-school-2nd-male](https://stats47.jp/blog/avg-height-high-school-2nd-male)|31→16|6260→3267|7.93→7.33|
|[記事・sewerage-coverage-rate-prefecture-gap](https://stats47.jp/blog/sewerage-coverage-rate-prefecture-gap)|20→5|1470→515|7.22→7.85|
|[県表・convenience-store-count-commercial](https://stats47.jp/ranking/convenience-store-count-commercial)|23→8|1065→230|7.89→8.54|
|[県表・food-manufacturing-shipment-amount](https://stats47.jp/ranking/food-manufacturing-shipment-amount)|22→7|646→193|5.04→5.22|
|[記事・convenience-store-density-map](https://stats47.jp/blog/convenience-store-density-map)|29→15|970→381|7.14→6.95|
|[県表・railway-passengers](https://stats47.jp/ranking/railway-passengers)|25→11|371→113|8.13→8.18|
|[県表・yogurt-consumption-expenditure](https://stats47.jp/ranking/yogurt-consumption-expenditure)|20→6|163→107|4.49→4.29|
|[記事・semiconductor-electronics-regional-map](https://stats47.jp/blog/semiconductor-electronics-regional-map)|36→23|1342→794|5.98→6.75|
|[県表・salmon-consumption-quantity](https://stats47.jp/ranking/salmon-consumption-quantity)|22→9|400→141|4.95→5.04|
|[県表・tobacco-consumption-expenditure](https://stats47.jp/ranking/tobacco-consumption-expenditure)|21→8|448→174|5.32→4.49|
|[記事・food-manufacturing-establishments-prefecture-gap](https://stats47.jp/blog/food-manufacturing-establishments-prefecture-gap)|13→1|424→250|5.79→6.02|
|[記事・miso-consumption-quantity-prefecture-gap](https://stats47.jp/blog/miso-consumption-quantity-prefecture-gap)|18→6|540→169|6.02→5.59|
|[記事・piano-ownership-prefecture-gap](https://stats47.jp/blog/piano-ownership-prefecture-gap)|27→15|576→297|6.66→6.52|
|[記事・road-length-per-km2-vs-average-road-traffic-volume](https://stats47.jp/blog/road-length-per-km2-vs-average-road-traffic-volume)|12→0|326→105|5.77→6.12|
|[記事・udon-soba-food-culture-prefecture-map](https://stats47.jp/blog/udon-soba-food-culture-prefecture-map)|13→1|180→68|6.47→6.41|
|[県表・employed-people-ratio-primary](https://stats47.jp/ranking/employed-people-ratio-primary)|25→13|836→394|4.77→4.58|
|[県表・game-console-consumption-expenditure](https://stats47.jp/ranking/game-console-consumption-expenditure)|14→2|166→27|4.2→4.56|
|[県表・konbu-consumption-expenditure](https://stats47.jp/ranking/konbu-consumption-expenditure)|20→8|186→137|4.99→4.78|
|[県表・new-hire-count](https://stats47.jp/ranking/new-hire-count)|12→0|245→84|6.77→6.36|
|[県表・non-regular-employment-rate](https://stats47.jp/ranking/non-regular-employment-rate)|23→11|150→91|4.88→5.0|
|[県表・whisky-consumption-expenditure](https://stats47.jp/ranking/whisky-consumption-expenditure)|15→3|158→44|4.51→5.39|
|[県表・wine-consumption-expenditure](https://stats47.jp/ranking/wine-consumption-expenditure)|16→4|159→68|5.0→5.31|
|[記事・croquette-consumption-expenditure-prefecture-gap](https://stats47.jp/blog/croquette-consumption-expenditure-prefecture-gap)|15→4|182→60|5.41→5.62|
|[記事・development-history-place-name-map](https://stats47.jp/blog/development-history-place-name-map)|19→8|1091→696|6.19→7.19|
|[県表・air-conditioner-consumption-quantity](https://stats47.jp/ranking/air-conditioner-consumption-quantity)|12→1|243→81|4.58→5.05|
|[県表・banana-consumption-quantity](https://stats47.jp/ranking/banana-consumption-quantity)|30→19|414→250|4.0→3.83|
|[県表・beer-consumption-expenditure](https://stats47.jp/ranking/beer-consumption-expenditure)|14→3|138→30|5.07→4.6|
|[県表・cake-consumption-expenditure](https://stats47.jp/ranking/cake-consumption-expenditure)|25→14|330→204|4.78→4.15|
|[県表・commute-by-bicycle](https://stats47.jp/ranking/commute-by-bicycle)|20→9|420→247|6.28→5.79|
|[県表・fishery-species-catch-mackerel](https://stats47.jp/ranking/fishery-species-catch-mackerel)|19→8|1263→523|5.53→5.53|
|[県表・instant-noodles-consumption-quantity](https://stats47.jp/ranking/instant-noodles-consumption-quantity)|17→6|249→89|4.8→5.0|
|[県表・shampoo-consumption-expenditure](https://stats47.jp/ranking/shampoo-consumption-expenditure)|14→3|92→58|6.15→6.03|
|[記事・agriculture-output-employment-productivity-gap](https://stats47.jp/blog/agriculture-output-employment-productivity-gap)|10→0|338→112|7.41→7.92|
|[記事・lake-count-prefecture-gap](https://stats47.jp/blog/lake-count-prefecture-gap)|12→2|530→276|6.28→6.98|
|[記事・public-bath-count-per-100k-prefecture-gap](https://stats47.jp/blog/public-bath-count-per-100k-prefecture-gap)|10→0|2300→1843|8.09→8.22|
|[県表・consumer-price-difference-index-housing](https://stats47.jp/ranking/consumer-price-difference-index-housing)|11→1|801→117|8.23→7.94|
|[県表・cut-flowers-consumption-expenditure](https://stats47.jp/ranking/cut-flowers-consumption-expenditure)|24→14|155→90|4.21→3.61|
|[県表・fire-deaths-per-100k](https://stats47.jp/ranking/fire-deaths-per-100k)|14→4|202→193|5.58→5.64|
|[県表・food-expenditure-total](https://stats47.jp/ranking/food-expenditure-total)|19→9|193→89|4.89→5.47|
|[県表・hobby-participation-rate-video-games](https://stats47.jp/ranking/hobby-participation-rate-video-games)|11→1|294→131|5.69→5.24|
|[県表・hospital-staff-by-occupation](https://stats47.jp/ranking/hospital-staff-by-occupation)|12→2|88→47|5.89→6.74|
|[県表・metabolic-syndrome-prevalence-among-checkup-recipients](https://stats47.jp/ranking/metabolic-syndrome-prevalence-among-checkup-recipients)|32→22|261→260|4.05→3.2|
|[県表・prefectural-manager-female-share](https://stats47.jp/ranking/prefectural-manager-female-share)|16→6|157→137|5.48→5.28|
|[県表・regional-industry-co2-emissions-estimate](https://stats47.jp/ranking/regional-industry-co2-emissions-estimate)|14→4|356→158|6.72→7.45|
|[県表・sewerage-coverage-rate](https://stats47.jp/ranking/sewerage-coverage-rate)|15→5|531→298|6.14→5.74|

### A2　表示減・順位悪化（32件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[県表・dual-income-household-ratio](https://stats47.jp/ranking/dual-income-household-ratio)|117→20|2576→1354|6.99→21.14|
|[県表・annual-sunshine-duration](https://stats47.jp/ranking/annual-sunshine-duration)|75→9|2065→276|4.83→8.85|
|[県表・fishing-port-count-by-type](https://stats47.jp/ranking/fishing-port-count-by-type)|43→1|4438→108|6.28→9.96|
|[県表・local-bonds-prefecture](https://stats47.jp/ranking/local-bonds-prefecture)|45→4|560→202|4.31→10.34|
|[記事・high-school-teacher-salary-prefecture-gap](https://stats47.jp/blog/high-school-teacher-salary-prefecture-gap)|42→6|1740→478|8.05→13.23|
|[記事・health-life-expectancy-structure](https://stats47.jp/blog/health-life-expectancy-structure)|34→1|1455→279|8.32→11.43|
|[県表・garbage-total-output](https://stats47.jp/ranking/garbage-total-output)|44→11|1650→734|5.33→7.38|
|[県表・wine-consumption-quantity](https://stats47.jp/ranking/wine-consumption-quantity)|34→2|232→54|3.91→6.3|
|[記事・household-solo-vs-dualincome](https://stats47.jp/blog/household-solo-vs-dualincome)|34→4|1022→220|6.7→12.24|
|[記事・carpenter-income-prefecture-gap](https://stats47.jp/blog/carpenter-income-prefecture-gap)|24→0|284→99|9.99→13.55|
|[記事・railway-theme-overview](https://stats47.jp/blog/railway-theme-overview)|31→7|1219→327|6.87→9.73|
|[記事・unemployment-structure](https://stats47.jp/blog/unemployment-structure)|27→4|1346→265|6.15→9.65|
|[県表・average-weight-middle-school-second-grade-male](https://stats47.jp/ranking/average-weight-middle-school-second-grade-male)|28→5|249→106|4.59→6.6|
|[記事・nurse-income-prefecture-gap](https://stats47.jp/blog/nurse-income-prefecture-gap)|19→0|358→24|13.6→23.13|
|[記事・police-officer-density-vs-crime-gap](https://stats47.jp/blog/police-officer-density-vs-crime-gap)|26→8|1227→462|5.86→8.81|
|[県表・voter-turnout-governor](https://stats47.jp/ranking/voter-turnout-governor)|19→1|191→101|7.87→13.26|
|[県表・avg-salary-police-prefecture](https://stats47.jp/ranking/avg-salary-police-prefecture)|48→31|754→615|7.09→14.21|
|[県表・day-time-population-ratio](https://stats47.jp/ranking/day-time-population-ratio)|22→5|933→339|6.45→9.49|
|[県表・sleep-avg-time-male](https://stats47.jp/ranking/sleep-avg-time-male)|17→2|210→33|7.37→10.58|
|[県表・general-hospital-count](https://stats47.jp/ranking/general-hospital-count)|17→3|818→262|6.22→10.01|
|[記事・day-time-population-prefecture-gap](https://stats47.jp/blog/day-time-population-prefecture-gap)|12→0|672→151|8.33→12.08|
|[記事・income-quintile-overview](https://stats47.jp/blog/income-quintile-overview)|13→1|273→81|6.85→9.12|
|[記事・manufacturing-establishments-prefecture-gap](https://stats47.jp/blog/manufacturing-establishments-prefecture-gap)|18→6|1477→562|6.98→9.05|
|[記事・marriage-divorce-okinawa](https://stats47.jp/blog/marriage-divorce-okinawa)|14→2|426→158|9.01→12.41|
|[記事・railway-station-count-prefecture-gap](https://stats47.jp/blog/railway-station-count-prefecture-gap)|13→1|1272→383|8.27→11.18|
|[県表・sales-amount-private](https://stats47.jp/ranking/sales-amount-private)|12→0|83→29|5.1→10.38|
|[記事・high-school-teacher-annual-income-vs-new-graduate-starting](https://stats47.jp/blog/high-school-teacher-annual-income-vs-new-graduate-starting)|17→6|320→206|6.87→10.15|
|[県表・telework-rate](https://stats47.jp/ranking/telework-rate)|11→0|95→69|6.78→9.88|
|[記事・elementary-school-children-count](https://stats47.jp/blog/elementary-school-children-count)|11→1|1306→346|7.94→11.8|
|[記事・fishery-catch-aquaculture-shift](https://stats47.jp/blog/fishery-catch-aquaculture-shift)|13→3|1655→228|8.58→12.65|
|[県表・beef-cattle-count](https://stats47.jp/ranking/beef-cattle-count)|12→2|497→95|5.86→7.92|
|[県表・golf-course-public](https://stats47.jp/ranking/golf-course-public)|10→0|640→26|8.9→26.04|

### A3　表示維持・増加（8件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[県表・associate-professor-annual-income](https://stats47.jp/ranking/associate-professor-annual-income)|25→3|113→218|10.08→10.36|
|[県表・katsuobushi-consumption-quantity](https://stats47.jp/ranking/katsuobushi-consumption-quantity)|29→14|350→584|3.83→4.6|
|[県表・regional-co2-emissions-estimate](https://stats47.jp/ranking/regional-co2-emissions-estimate)|35→20|490→682|4.57→5.78|
|[県表・psychiatric-bed-count](https://stats47.jp/ranking/psychiatric-bed-count)|19→5|565→802|5.42→4.47|
|[県表・gini-coefficient-disposable-income](https://stats47.jp/ranking/gini-coefficient-disposable-income)|14→3|149→176|6.57→9.49|
|[県表・midwife-count](https://stats47.jp/ranking/midwife-count)|12→1|97→109|5.62→8.39|
|[県表・turnover-rate](https://stats47.jp/ranking/turnover-rate)|24→13|331→362|4.51→5.45|
|[県表・deaths-lifestyle-diseases](https://stats47.jp/ranking/deaths-lifestyle-diseases)|31→21|239→256|4.22→4.36|

### A4　その他の表示減（39件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[県表・hair-coloring-consumption-expenditure](https://stats47.jp/ranking/hair-coloring-consumption-expenditure)|112→6|350→31|2.5→3.58|
|[県表・physical-disability-certificates-issued](https://stats47.jp/ranking/physical-disability-certificates-issued)|62→9|1408→291|4.34→5.45|
|[記事・professor-income-prefecture-gap](https://stats47.jp/blog/professor-income-prefecture-gap)|57→6|1175→305|9.15→10.73|
|[県表・school-teacher-annual-income](https://stats47.jp/ranking/school-teacher-annual-income)|71→26|1130→692|7.88→8.98|
|[県表・table-salt-consumption-quantity](https://stats47.jp/ranking/table-salt-consumption-quantity)|54→12|784→170|6.17→4.89|
|[県表・pm25-general-station-compliance-rate](https://stats47.jp/ranking/pm25-general-station-compliance-rate)|37→7|484→157|5.13→6.99|
|[県表・future-population](https://stats47.jp/ranking/future-population)|37→11|412→264|4.6→5.92|
|[記事・local-government-debt-burden](https://stats47.jp/blog/local-government-debt-burden)|55→30|1477→689|5.55→7.17|
|[記事・precipitation-snow-regional-gap](https://stats47.jp/blog/precipitation-snow-regional-gap)|45→20|2805→1023|7.45→9.11|
|[県表・single-person-households](https://stats47.jp/ranking/single-person-households)|25→2|294→45|6.37→5.18|
|[県表・high-school-count](https://stats47.jp/ranking/high-school-count)|29→7|1352→608|6.84→8.54|
|[記事・aging-solo-living-crisis](https://stats47.jp/blog/aging-solo-living-crisis)|45→24|1900→596|7.71→9.02|
|[記事・farmland-crisis-abandoned-land](https://stats47.jp/blog/farmland-crisis-abandoned-land)|37→16|1223→465|6.85→8.6|
|[県表・food-self-sufficiency-rate-calorie](https://stats47.jp/ranking/food-self-sufficiency-rate-calorie)|26→5|2418→515|5.48→7.29|
|[記事・food-spending-pattern](https://stats47.jp/blog/food-spending-pattern)|31→11|468→279|5.76→7.59|
|[記事・renewable-energy-regional-gap](https://stats47.jp/blog/renewable-energy-regional-gap)|31→12|577→251|8.34→6.48|
|[県表・grilled-eel-consumption-expenditure](https://stats47.jp/ranking/grilled-eel-consumption-expenditure)|24→5|499→202|4.26→6.1|
|[県表・pig-count](https://stats47.jp/ranking/pig-count)|19→0|1017→224|5.84→6.89|
|[県表・retail-store-count](https://stats47.jp/ranking/retail-store-count)|25→7|446→297|3.9→5.64|
|[記事・estat-7-techniques-from-unusable-to-usable](https://stats47.jp/blog/estat-7-techniques-from-unusable-to-usable)|17→2|550→125|7.83→6.3|
|[記事・prefectural-income-gdp-ranking](https://stats47.jp/blog/prefectural-income-gdp-ranking)|22→7|1728→356|8.83→10.67|
|[県表・long-term-care-certified-persons](https://stats47.jp/ranking/long-term-care-certified-persons)|24→10|398→164|6.56→7.69|
|[県表・piano-ownership-multi-person-households-per-1000](https://stats47.jp/ranking/piano-ownership-multi-person-households-per-1000)|17→3|262→54|6.93→8.65|
|[記事・food-consumption-prefecture-battle](https://stats47.jp/blog/food-consumption-prefecture-battle)|15→2|1163→181|8.05→9.15|
|[記事・municipality-count-prefecture-gap](https://stats47.jp/blog/municipality-count-prefecture-gap)|14→1|6287→1237|8.84→10.16|
|[記事・rice-consumption-quantity-ranking](https://stats47.jp/blog/rice-consumption-quantity-ranking)|50→37|2634→972|6.18→4.94|
|[県表・fishery-workers](https://stats47.jp/ranking/fishery-workers)|21→8|793→256|6.45→5.42|
|[県表・university-professor-annual-income](https://stats47.jp/ranking/university-professor-annual-income)|14→1|243→45|13.31→14.82|
|[県表・chicken-consumption-quantity](https://stats47.jp/ranking/chicken-consumption-quantity)|13→1|405→76|6.61→4.26|
|[記事・public-phone-count](https://stats47.jp/blog/public-phone-count)|19→8|1199→618|6.54→8.06|
|[記事・temperature-extremes-map](https://stats47.jp/blog/temperature-extremes-map)|11→0|4195→782|8.06→9.31|
|[記事・urban-parks-green-infrastructure](https://stats47.jp/blog/urban-parks-green-infrastructure)|15→4|655→182|6.38→8.07|
|[県表・road-total-length](https://stats47.jp/ranking/road-total-length)|18→7|643→272|5.11→6.45|
|[記事・census-2025-population-change-rate-prefecture](https://stats47.jp/blog/census-2025-population-change-rate-prefecture)|10→0|417→122|8.38→10.0|
|[記事・habitable-area-land-use](https://stats47.jp/blog/habitable-area-land-use)|14→4|1877→704|7.85→9.22|
|[県表・chuhai-consumption-quantity](https://stats47.jp/ranking/chuhai-consumption-quantity)|11→1|58→11|3.45→2.18|
|[県表・education-cost-all-households](https://stats47.jp/ranking/education-cost-all-households)|14→4|81→33|3.95→5.64|
|[県表・retail-sales-amount-by-prefecture](https://stats47.jp/ranking/retail-sales-amount-by-prefecture)|12→2|326→223|6.44→7.5|
|[県表・stillbirths-after-22-weeks](https://stats47.jp/ranking/stillbirths-after-22-weeks)|10→0|172→16|3.98→5.81|

### B　低CTR（22件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[県表・public-bath-count](https://stats47.jp/ranking/public-bath-count)|1→6|185→1986|7.48→6.25|
|[記事・roadside-station-count-prefecture-gap](https://stats47.jp/blog/roadside-station-count-prefecture-gap)|12→8|3413→1178|7.65→8.3|
|[記事・towns-villages-larger-than-cities](https://stats47.jp/blog/towns-villages-larger-than-cities)|1→0|118→1086|8.45→8.52|
|[記事・kanagawa-food-culture](https://stats47.jp/blog/kanagawa-food-culture)|4→7|99→593|5.23→4.74|
|[県表・average-height-high-school-second-grade-female](https://stats47.jp/ranking/average-height-high-school-second-grade-female)|1→1|69→586|6.81→7.29|
|[記事・child-height-regional-gap](https://stats47.jp/blog/child-height-regional-gap)|6→7|510→571|7.51→8.14|
|[記事・nuclear-power-plant-count-prefecture-gap](https://stats47.jp/blog/nuclear-power-plant-count-prefecture-gap)|8→0|1119→532|4.56→4.45|
|[記事・welfare-expenses-squeeze](https://stats47.jp/blog/welfare-expenses-squeeze)|13→7|1678→527|3.19→5.03|
|[記事・airport-count-prefecture-gap](https://stats47.jp/blog/airport-count-prefecture-gap)|4→3|1372→475|9.49→11.61|
|[記事・population-density-urbanization](https://stats47.jp/blog/population-density-urbanization)|7→3|1029→449|7.62→7.36|
|[県表・fishery-species-catch-tuna](https://stats47.jp/ranking/fishery-species-catch-tuna)|3→3|373→446|6.61→6.51|
|[記事・distinctive-place-name-kanji-by-prefecture](https://stats47.jp/blog/distinctive-place-name-kanji-by-prefecture)|10→1|956→444|7.17→7.99|
|[記事・natural-increase-rate-prefecture-gap](https://stats47.jp/blog/natural-increase-rate-prefecture-gap)|8→2|939→361|5.71→4.2|
|[県表・public-phone-count](https://stats47.jp/ranking/public-phone-count)|11→5|509→360|6.5→6.22|
|[記事・sewage-treatment-coverage-rate-vs-flush-toilet-population](https://stats47.jp/blog/sewage-treatment-coverage-rate-vs-flush-toilet-population)|11→5|809→341|7.19→8.22|
|[県表・fishery-species-catch-bonito](https://stats47.jp/ranking/fishery-species-catch-bonito)|8→4|918→338|6.83→8.6|
|[記事・local-tax-regional-gap](https://stats47.jp/blog/local-tax-regional-gap)|10→3|552→333|5.84→6.64|
|[記事・wholesale-annual-sales-amount-prefecture-gap](https://stats47.jp/blog/wholesale-annual-sales-amount-prefecture-gap)|3→4|395→333|5.79→5.05|
|[記事・prefectural-height-male-female-gap](https://stats47.jp/blog/prefectural-height-male-female-gap)|5→4|388→328|7.08→6.9|
|[記事・manufacturing-shipment-prefecture-ranking](https://stats47.jp/blog/manufacturing-shipment-prefecture-ranking)|11→4|731→323|6.77→8.3|
|[県表・fishery-species-catch-yellowtail](https://stats47.jp/ranking/fishery-species-catch-yellowtail)|9→2|266→310|5.86→7.55|
|[記事・sports-participation-rate-kendo-prefecture-gap](https://stats47.jp/blog/sports-participation-rate-kendo-prefecture-gap)|1→3|9→300|6.67→5.5|

### C　平均8〜20位（69件）

|対象|クリック|表示|平均順位|
|---|---:|---:|---:|
|[記事・library-books-prefecture-gap](https://stats47.jp/blog/library-books-prefecture-gap)|17→14|1145→792|7.56→8.19|
|[県表・elementary-school-count](https://stats47.jp/ranking/elementary-school-count)|12→9|646→378|6.28→9.57|
|[県表・academic-achievement-test-average-rate](https://stats47.jp/ranking/academic-achievement-test-average-rate)|15→11|385→331|6.65→8.16|
|[県表・high-school-teacher-annual-income](https://stats47.jp/ranking/high-school-teacher-annual-income)|12→10|437→322|10.79→13.93|
|[記事・fiscal-self-reliance-gap](https://stats47.jp/blog/fiscal-self-reliance-gap)|12→3|1071→280|8.02→10.02|
|[記事・park-green-space-gap](https://stats47.jp/blog/park-green-space-gap)|5→2|505→277|7.66→8.46|
|[記事・natto-consumption-east-west-divide](https://stats47.jp/blog/natto-consumption-east-west-divide)|10→10|599→276|6.76→10.21|
|[記事・forest-coverage-woodland-economy](https://stats47.jp/blog/forest-coverage-woodland-economy)|4→4|823→264|7.55→8.69|
|[記事・fertility-rate-prefecture-gap](https://stats47.jp/blog/fertility-rate-prefecture-gap)|3→1|665→240|6.67→13.28|
|[県表・bonus-admin-prefecture](https://stats47.jp/ranking/bonus-admin-prefecture)|4→9|87→238|9.43→9.97|
|[記事・other-bread-consumption-quantity](https://stats47.jp/blog/other-bread-consumption-quantity)|15→15|344→232|7.93→8.33|
|[記事・dentist-income-prefecture-gap](https://stats47.jp/blog/dentist-income-prefecture-gap)|11→3|289→223|6.77→10.85|
|[記事・workplace-accident-regional-map](https://stats47.jp/blog/workplace-accident-regional-map)|13→9|668→222|8.19→8.59|
|[県表・average-height-primary-school-fifth-grade-male](https://stats47.jp/ranking/average-height-primary-school-fifth-grade-male)|6→9|489→222|8.58→11.19|
|[県表・aquarium-count](https://stats47.jp/ranking/aquarium-count)|5→2|276→219|7.17→8.28|
|[記事・natto-production-vs-consumption](https://stats47.jp/blog/natto-production-vs-consumption)|2→2|139→212|8.11→9.49|
|[記事・kochi-municipal-finance](https://stats47.jp/blog/kochi-municipal-finance)|11→4|312→209|6.56→8.81|
|[記事・layer-hen-count-prefecture-gap](https://stats47.jp/blog/layer-hen-count-prefecture-gap)|5→3|176→201|6.05→8.02|
|[県表・fishery-species-catch-sardine](https://stats47.jp/ranking/fishery-species-catch-sardine)|8→1|812→193|6.76→8.01|
|[記事・final-disposal-site-remaining-capacity-prefecture-gap](https://stats47.jp/blog/final-disposal-site-remaining-capacity-prefecture-gap)|7→2|184→189|5.84→8.3|
|[県表・railway-station-count](https://stats47.jp/ranking/railway-station-count)|14→5|568→188|7.96→9.27|
|[県表・fishery-species-catch-pacific-saury](https://stats47.jp/ranking/fishery-species-catch-pacific-saury)|10→3|832→187|7.67→9.78|
|[記事・local-finance-theme-overview](https://stats47.jp/blog/local-finance-theme-overview)|11→3|533→182|7.9→8.38|
|[県表・theft-offenses-recognized](https://stats47.jp/ranking/theft-offenses-recognized)|12→7|283→182|5.45→9.38|
|[記事・nagano-municipal-finance](https://stats47.jp/blog/nagano-municipal-finance)|6→2|445→175|7.91→8.62|
|[記事・sewage-treatment-coverage-rate-vs-sewerage-penetration-rate](https://stats47.jp/blog/sewage-treatment-coverage-rate-vs-sewerage-penetration-rate)|8→1|516→175|6.44→9.37|
|[県表・manufacturing-shipment-amount](https://stats47.jp/ranking/manufacturing-shipment-amount)|—→4|—→171|—→11.24|
|[県表・marine-fishery-catch](https://stats47.jp/ranking/marine-fishery-catch)|9→2|143→167|6.86→8.14|
|[記事・healthy-life-expectancy-male-female-gap](https://stats47.jp/blog/healthy-life-expectancy-male-female-gap)|3→4|376→165|8.47→8.71|
|[記事・roadside-station-prefecture-gap](https://stats47.jp/blog/roadside-station-prefecture-gap)|4→2|161→157|9.18→9.14|
|[記事・toyama-municipal-finance](https://stats47.jp/blog/toyama-municipal-finance)|10→1|330→153|7.71→9.24|
|[記事・dog-registration-prefecture-gap](https://stats47.jp/blog/dog-registration-prefecture-gap)|2→2|136→151|7.78→8.8|
|[県表・crude-birth-rate](https://stats47.jp/ranking/crude-birth-rate)|4→1|245→149|6.35→11.37|
|[県表・sewage-treatment-coverage-rate](https://stats47.jp/ranking/sewage-treatment-coverage-rate)|3→1|312→149|8.74→9.03|
|[記事・convenience-store-count-commercial-vs-ratio-of-general](https://stats47.jp/blog/convenience-store-count-commercial-vs-ratio-of-general)|3→1|271→143|7.25→8.01|
|[記事・garbage-total-output](https://stats47.jp/blog/garbage-total-output)|12→5|627→143|7.03→9.01|
|[県表・university-count](https://stats47.jp/ranking/university-count)|—→2|—→143|—→12.08|
|[記事・future-population-change-rate-2050-prefecture-gap](https://stats47.jp/blog/future-population-change-rate-2050-prefecture-gap)|9→2|467→140|7.6→8.74|
|[記事・water-sewage-crisis](https://stats47.jp/blog/water-sewage-crisis)|2→1|132→138|7.05→11.22|
|[県表・auto-mechanic-annual-income](https://stats47.jp/ranking/auto-mechanic-annual-income)|0→0|82→135|10.54→8.98|
|[記事・pachinko-education-cost](https://stats47.jp/blog/pachinko-education-cost)|7→1|231→132|7.85→9.26|
|[記事・school-lunch-expenditure-ranking](https://stats47.jp/blog/school-lunch-expenditure-ranking)|5→5|425→131|8.42→8.43|
|[県表・port-container-count](https://stats47.jp/ranking/port-container-count)|9→2|652→131|8.28→9.07|
|[記事・kiwi-consumption-quantity-prefecture-gap](https://stats47.jp/blog/kiwi-consumption-quantity-prefecture-gap)|5→3|33→129|4.48→8.36|
|[記事・sewage-treatment-coverage-rate-prefecture-gap](https://stats47.jp/blog/sewage-treatment-coverage-rate-prefecture-gap)|3→1|327→125|6.34→8.57|
|[記事・specific-health-checkup-participation-rate-prefecture-gap](https://stats47.jp/blog/specific-health-checkup-participation-rate-prefecture-gap)|5→3|130→124|6.06→9.41|
|[記事・pachinko-shop-density-per-10k-vs-high-school-education-cost](https://stats47.jp/blog/pachinko-shop-density-per-10k-vs-high-school-education-cost)|4→3|118→121|7.67→8.74|
|[県表・average-height-primary-school-fifth-grade-female](https://stats47.jp/ranking/average-height-primary-school-fifth-grade-female)|3→4|234→121|8.85→11.21|
|[記事・waste-management-recycling-gap](https://stats47.jp/blog/waste-management-recycling-gap)|8→0|405→120|7.18→8.28|
|[県表・annual-minimum-relative-humidity](https://stats47.jp/ranking/annual-minimum-relative-humidity)|4→1|309→120|8.26→8.91|
|[記事・major-lake-area-prefecture-gap](https://stats47.jp/blog/major-lake-area-prefecture-gap)|2→1|286→117|8.54→9.59|
|[県表・wind-power-capacity](https://stats47.jp/ranking/wind-power-capacity)|0→2|26→116|11.73→8.59|
|[県表・delivery-hospital-count](https://stats47.jp/ranking/delivery-hospital-count)|13→9|234→115|7.69→8.14|
|[記事・pharmacy-count-prefecture-ranking](https://stats47.jp/blog/pharmacy-count-prefecture-ranking)|2→3|105→112|7.65→8.31|
|[記事・dual-income-household-ratio-vs-rooms-per-dwelling](https://stats47.jp/blog/dual-income-household-ratio-vs-rooms-per-dwelling)|6→2|291→111|6.84→8.05|
|[記事・pm25-general-station-compliance-rate-prefecture-gap](https://stats47.jp/blog/pm25-general-station-compliance-rate-prefecture-gap)|—→4|—→106|—→8.59|
|[記事・niigata-municipal-finance](https://stats47.jp/blog/niigata-municipal-finance)|5→4|195→105|7.02→9.01|
|[県表・barber-beauty-salon-count](https://stats47.jp/ranking/barber-beauty-salon-count)|5→1|136→105|5.6→10.25|
|[県表・gyoza-frozen-consumption-expenditure](https://stats47.jp/ranking/gyoza-frozen-consumption-expenditure)|10→2|676→105|7.35→11.3|
|[記事・kanagawa-municipal-finance](https://stats47.jp/blog/kanagawa-municipal-finance)|8→4|256→104|7.87→8.63|
|[記事・recycling-rate-gap](https://stats47.jp/blog/recycling-rate-gap)|2→0|123→104|7.85→8.19|
|[記事・firefighting-capacity-gap](https://stats47.jp/blog/firefighting-capacity-gap)|3→1|276→103|7.11→8.11|
|[県表・annual-clear-days](https://stats47.jp/ranking/annual-clear-days)|0→0|299→103|8.42→11.93|
|[県表・sole-proprietor-sales](https://stats47.jp/ranking/sole-proprietor-sales)|10→3|186→103|7.11→8.22|
|[記事・per-capita-fixed-asset-tax-pref-municipal-prefecture-gap](https://stats47.jp/blog/per-capita-fixed-asset-tax-pref-municipal-prefecture-gap)|—→1|—→102|—→9.57|
|[県表・library-books](https://stats47.jp/ranking/library-books)|2→3|154→101|7.65→9.28|
|[記事・gas-expenditure-ranking](https://stats47.jp/blog/gas-expenditure-ranking)|1→2|100→100|11.89→16.19|
|[記事・sleep-avg-time-female-prefecture-gap](https://stats47.jp/blog/sleep-avg-time-female-prefecture-gap)|1→3|138→100|7.51→9.8|
|[県表・pm25-compliant-general-station-count](https://stats47.jp/ranking/pm25-compliant-general-station-count)|6→10|131→100|6.22→8.46|
