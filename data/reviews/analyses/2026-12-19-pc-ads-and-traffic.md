---
title: 国内PCのランキング本文広告はどこで見えるか、海外PCの増加はどこから来たか
date: 2026-12-19
domain: ads
author: Codex
tasks: [ADSENSE-DESKTOP-AUTOADS-01, ADSENSE-OVERLAY-AB-01, GSC-USER-ACTIONS-01]
---

# ランキングの読みやすさを保ちながら本文枠を検証する

12月19日調査。給与や生活費を比べる人（仕事・家計、HARMのAとM）は、表・地図・年次を行き来する。無料の比較を広告が支える。国内PCでのランキング閲覧と年次切替は利用の証拠。購入意向や広告変更による増収は未検証。

[全画面広告の計画](../../adsense/experiments.json)を優先し、配信・画面・タグ・流入制御は固定する。[前回の記録](../../improvement/adsense-improvement/improvement-log.md)から判断を更新した。解説は折りたたまれるため、段落間へ広告を移す案は保留。先に現位置のまま読み込み開始距離を検討する。国内の減収と海外構成比の増加を分けて追う。

## 国内PCで何が変わったか

対象は2026年のW49（11月29日〜12月5日）とW50（12月6〜12日）。AdSenseの国内PC全体は407→312円。本文枠は42→31円、視認率43.07→38.73%（−4.34ポイント）。右上は42→36円、91.18→89.99%。本文の減収は国内PC減収の約12%に限られる。右上の高さや広告形式は異なり、同じ視認率を目標にはしない。

以下はGA4で日本・desktop・ページパスが `/ranking/` から始まる閲覧に限定。本文は `stats47-ranking-incontent-mobile`（名称にmobileを含むがPCにも配信）。遷移時など別パスに付いた表示2件・3件を除いた。収益はGA4の推計円。AdSenseの収益との加算や相互補完はしない。

|期間|ランキングPV|本文表示|100 PV当たり表示|本文千表示当たり円|本文推計円|ランキング千PV当たり本文円|同じ分母の右上円|
|---|---:|---:|---:|---:|---:|---:|---:|
|11月15〜21日|3,629|1,760|48.50|21.50|37.84|10.43|7.27|
|11月22〜28日|2,662|1,437|53.98|32.26|46.36|17.42|18.64|
|W49|2,821|1,430|50.69|28.98|41.44|14.69|14.21|
|W50|2,491|1,219|48.94|25.28|30.82|12.37|13.41|

- 本文推計差−10.62円を[既存の分解式](../../../packages/ops/src/metrics/lib/adsense-trial.mjs)で6通りの置換順で平均すると、千表示単価−4.89円、PV−4.46円、表示回数/PV−1.27円。単価と視認率との因果関係は分からない。
- Bing自然検索は1,388→1,124 PVで純減330 PVの80%相当。本文743→572表示、12.31→8.60円。中華麺支出30→0、納豆支出43→19、年間日照時間25→2 PV。前々週は各1、8、13 PVなので、単週の山と持続的な流入減を分ける。Google自然検索は940→975 PV、本文443→440表示、20.48→15.68円。PVが増えても単価が落ちた。note.comは112→44 PV、本文1.29→0.32円。
- 25%スクロールイベントは933→763件（100 PV当たり33.1→30.6）、50%は526→423件。年次切替は367→323件（同13.0→13.0）。12月6〜9日と13〜16日の同曜日比較では、本文754→756表示、同20.39→17.46円、25%到達469→359件、年次切替175→219件。到達イベントだけで利用減少とは言えない。12月19日の[UI変更](2026-12-18-ui-ux.md)はこの観測の後。

## 初期画面と読み込み距離の調査

0745d719b のローカル環境。実広告を無効にし、W50国内PCの上位3ページで予約枠580×280を測定。実画面の解像度とブラウザ表示領域は別。3サイズは再現条件で、利用者の構成比で重み付けしていない。

|対象（W50 PV）|表示領域|画面下端から枠上端まで px|先読み開始までのスクロール px（現行600 / 案400）|半分見える最短距離 px（全スクロール量比）|
|---|---|---:|---:|---:|
|訪日外国人（84）|1280×720|471|0 / 71|611（14.2%）|
|同上|1366×768|437|0 / 37|577（15.8%）|
|同上|1920×1080|159|0 / 0|299（10.1%）|
|農業産出額（39）|1280×720|615|15 / 215|755（16.9%）|
|同上|1366×768|601|1 / 201|741（19.4%）|
|同上|1920×1080|362|0 / 0|502（15.8%）|
|パン消費量（38）|1280×720|567|0 / 167|707（16.2%）|
|同上|1366×768|549|0 / 149|689（18.5%）|
|同上|1920×1080|310|0 / 0|450（14.6%）|

[本文の配置](../../../apps/web/src/features/ranking/components/RankingKeyPage/RankingPageContentSections.tsx)はデータ利用欄、考察、本文広告、FAQの順。表の内容高2,531pxに対し内部スクロール領域は430px。表を読む間にページ自体が動かない場合がある。考察の見出しは閉じた状態で44px。パンの1366×768で展開すると枠上端は1,317→1,750pxに移り、半分見える位置は18.5→26.9%。[25%イベント](../../../apps/web/src/lib/analytics/components/ReadProgressTracker.tsx)ではこの差も1秒の滞在も測れない。

[先読み判定](../../../apps/web/src/lib/google-adsense/components/AdSenseAd.tsx)の開始距離は画面下からの距離から余白を引き、負なら0。半分の位置は同距離に140pxを足した。現行で9条件中7条件、400px案で3条件、300px案で1条件が初期読み込み圏内。読み込み成立や視認の実測値ではない。[Googleの視認率](https://support.google.com/adsense/answer/4510652?hl=ja)の分母は測定できた表示で、通常のディスプレイ広告は面積50%以上が連続1秒以上見えることが条件。全表示×視認率を実視認数としない。

## 次の単独検証案

1. 全画面試験の終了・採否、終了後の観測とUI変更の検証期間を確認する。条件が安定した国内PC同一枠の確定2週を比較。週次の `units-platforms-jp` が未取得なら待つ。右上とともに単価だけ下がる、または本文の視認率が回復すれば先読み変更を見送る。
2. 低視認が続く場合は、ランキング本文1枠だけPCの先読み600→400pxを候補にする。300pxは速いスクロールでの遅れを避けるため後回し。幅・高さ・位置・右上・スマホ250px・他の広告設定は固定。テスト前に拡大表示、低速回線、表の内部スクロール、考察の開閉、CSVや年次操作との干渉を確認する。広告の追加・追従化・表の途中への挿入は見送る。
3. 主指標はGA4国内PCのランキング千PV当たり本文推計収益。AdSense国内PCの総ページRPM、本文と右上の視認率・表示・単価、GA4の年次切替・サイト内遷移/千PV、表示ずれを併記。前後各2確定週以上の同曜日を比較し、流入構成と右上の変動も確認する。これは前後比較で、全画面A/Bの両群評価には使わない。表示が10%減ると同じPVで収益を保つのに単価約11.1%増が必要。
4. 遅延で空白が目立つ、操作が塞がる、重なる場合は直ちに戻す。視認率だけ改善して収益・利用が低下したら採用しない。主指標と視認率がいずれも改善し、全体収益と閲覧に悪化がない傾向が続いた場合のみ採用候補。欠測・同時変更・週ごとの逆転は保留。金額が小さいため広い改修より既存集計を使う。

## 海外PCの流入はどこから来たか

[W49](../../adsense/snapshots/2026-W49/devices.csv)と[W50](../../adsense/snapshots/2026-W50/devices.csv)のAdSense全地域PCから国内PCを差し引くと、海外は1,842→3,156 PV、約1→2円。海外の構成比が上がると全体のRPMは下がるが、国内の減収を説明しない。

GA4で同じ期間に観測した海外PCは1,527→2,129 PV。ホストはstats47.jp。日本と国不明（W50は9 PV）を除いた。以下は日・国・セッション参照元/メディア別の行の合計。セッション数は集計粒度で差があり、国別のみだとW50は2,829。PVや広告表示の定義・捕捉範囲が異なるため、AdSenseの海外PVにこの比率を掛けない。

|W50のセッション参照元|セッション|エンゲージメントあり|PV|広告表示|GA4推計円|
|---|---:|---:|---:|---:|---:|
|直接（direct / none）|2,201|54|1,752|12|0.039|
|未設定（not set）|569|0|193|0|0|
|その他の参照元|56|42|184|55|2.478|
|合計|2,826|96|2,129|67|2.517|

- 直接・未設定は1,458→1,945 PVで、増分602 PV中487 PV。W50の91.4%を占め、推計収益は約1.5%。その他のうちGoogle自然検索は18セッション、21 PV、34表示、1.668円。note.com経由は19セッション、144 PV、10表示、0.501円。小標本につき翌週の再現性を確認する。
- 香港は976→14 PV、中国は351→1,719 PV。12月2・3・4日に香港249→116→6 PV、中国4→94→128 PV。中国のW50は直接1,523、未設定186、Bing関連10 PV。市区町村579、都道府県などの地域522、ランキング254、ブログ139、タグ122 PVと多数のページ種別に分散。ブラウザ別集計でWindowsのChromeが2,427セッション。シンガポールは128 PV中124 PVが直接。4地域（中国・香港・シンガポール・英国）の直接・未設定を初回ユーザー参照元で引き直しても直接のまま。
- 12月6〜9日と13〜16日で、中国は868→1,337 PV、広告表示9→1。海外全体は1,161→1,539 PV。集中は継続した。[直接流入](https://support.google.com/analytics/answer/15258820?hl=ja)には経路情報が失われた訪問も含む。単一の運営者、機械アクセス、無効トラフィックを特定する証拠は得ていない。
- [AdSense国別・全端末](../../adsense/snapshots/2026-W50/countries.csv)では中国が広告リクエスト5,633、広告一致率2.54%、17表示。英国は4,666、17.66%、425表示。一方GA4の英国はPC9 PV、モバイル113 PV、広告表示はいずれも0。英国のAdSense表示をPCや特定の参照元に帰属させない。

**再検討条件**　国別遮断・広告除外・計測フィルタは採用しない。次の週次確認で同じ条件を再集計。英国の差や中国への集中が続けば、取得できる期間でAdSenseの国×端末とCloudflareの国×日×HTMLリクエストを突合する。既存のCloudflare利用集計に同じ粒度の該当週はない。参照元の有無、検証済みクローラーの別、時間集中、キャッシュ負荷を集計し、通常の検索・紹介・読者を分けられ、実害が確認できる場合だけ個別対策を検討する。識別子・生ログを保存しない。

## 再集計

既存の[読み取り専用のGA4照会](../../../.claude/scripts/metrics/ga4-query.mjs)を使用。次回は期間を置き換える。出力行数がrowCountと一致しなければ日付を分割。国内の本文・右上は同一パス条件。海外は国・参照元を残して日曜から土曜に集計。部分週は同じ曜日で比べる。

```bash
desktopReportQuery() {
  node .claude/scripts/metrics/ga4-query.mjs --start 2026-11-15 --end 2026-12-16 --format json --limit 50000 --filter 'deviceCategory==desktop' "$@"
}
rankingReportQuery() {
  desktopReportQuery --japan --filter 'pagePath^=/ranking/' "$@"
}
rankingReportQuery --dims date,sessionSourceMedium --metrics screenPageViews,sessions,engagedSessions
rankingReportQuery --dims date,sessionSourceMedium,adUnitName --filter 'adUnitName=in:stats47-ranking-incontent-mobile|stats47-ranking-rail-top' --metrics publisherAdImpressions,totalAdRevenue
rankingReportQuery --dims date,customEvent:progress --filter 'eventName==read_progress' --metrics eventCount
rankingReportQuery --dims date,eventName --metrics eventCount
rankingReportQuery --dims date,pagePath --filter 'sessionSourceMedium==bing / organic' --metrics screenPageViews,engagedSessions,sessions
desktopReportQuery --dims date,countryId,sessionSourceMedium --metrics sessions,engagedSessions,screenPageViews,userEngagementDuration,publisherAdImpressions,totalAdRevenue
desktopReportQuery --dims date,countryId,pagePath --filter 'countryId=in:CN|GB|SG|HK|US|KR' --metrics screenPageViews,userEngagementDuration
npm run metrics:adsense-impact
```

## 追調査　Bingの入口と回遊（2026年12月19日）

GA4のタイムゾーンはAsia/Tokyo。10月18日〜12月17日を日本・PC・`bing / organic` に限定。ランキングは `/ranking/` 以下で、一覧 `/ranking` は含めない。日次の合計値を使う。入口はlandingPage、閲覧はpagePath。セッションは検索結果のクリック数と一致するとは限らない。

|期間|サイト全体のセッション|ランキングが入口のセッション|ランキングPV|うち入口もランキングのPV|
|---|---:|---:|---:|---:|
|11月22〜28日|1,334|591|1,102|979|
|11月29日〜12月5日|1,401|673|1,388|1,190|
|12月6〜12日|1,351|566|1,124|912|
|12月6〜10日（日〜木）|1,121|465|904|774|
|12月13〜17日（日〜木）|918|380|944|693|

- W49→W50のサイト全体のセッションは3.6%減、ランキングが入口のセッションは15.9%減。ランキング以外が入口の閲覧も含むランキングPVは264減。入口もランキングのPVは278減、その他の入口・不明からのランキングPVは198→212で14増。市区町村配下のPVは98→230と逆方向に動いた。
- 入口もランキングのPVを「入口セッション数 × 同セッション当たりランキングPV」に分解すると、入口数の減少が約181 PV、閲覧の深さ（1.77→1.61）の低下が約97 PV。各因子の差と他方の前後平均の積。日・入口別の合計で、個人の経路を復元した値ではない。
- 10月18日からの8完了週のランキングPVは1,163、1,324、1,036、1,363、1,339、1,102、1,388、1,124。W49は期間内最高。金曜の12月4日→11日だけで297→182 PV、入口129→76セッション。週間減の43.6%と49.5%に相当。中華麺支出の30→0 PVは、うち28 PVが4日に集中し、W49の入口は3セッション。検索順位の下落だけでは説明できない。
- 集中の反動で片付けられないのは年間日照時間。最初の6週の入口は13、9、8、12、14、12、続く2週は19→2、12月13〜17日は1セッション。納豆支出は最初の6週が2〜6、直近2週は23→8。先に日照時間を調べる。12月13〜17日は前週同曜日比で入口が18.3%減り、ランキングPVは4.4%増えた。PVの回復だけで集客回復とは判定しない。
- 12月19日に日照時間・納豆支出・中華麺支出・実質可処分所得・灯油消費量・まぐろ消費量の公開HTMLを確認。全6件が200、自己参照canonical、index,follow、X-Robots-Tagなし、[サイトマップ](https://stats47.jp/sitemap/3.xml)に掲載。[robots.txt](https://stats47.jp/robots.txt)にBing向けのランキング除外なし。現在の公開設定で共通の障害は見つからない。過去の一時障害やBingでの登録状態は判定できない。
- [Bing Webmaster Toolsの検索パフォーマンス](https://www.bing.com/webmasters/help/search-performance-c680da36)は未ログインで、クエリ別の表示回数・掲載順位・クリックは未確認。日照時間、納豆、中華麺の順に同期間・同じ検索面で確認し、順位維持で表示減なら需要・検索語構成、表示維持でクリック率低下なら検索結果の見出し、順位低下や表示消失ならURL検査と重複先を優先。GoogleのデータでBingの順位を代用しない。全画面試験中はタイトル、リンク、配信を変えない。

## 追調査　Cloudflareと海外アクセス（2026年12月19日）

移行前の `git ls-tree 44fa5a090^:data/cloudflare/snapshots` と `npm run state:pull -- cloudflare/snapshots` で日付の異なる31日を確認。日別ファイルの `workers.byScript.stats47` のみ使用。アカウント総数は除外。UTCの日界に合わせてGA4の時刻を9時間引いた。11月29日、12月3日、6日の欠測を0とせず、両週でそろう月・火・水・金・土だけを比較。

|指標|11月30日、12月1・2・4・5日|12月7・8・9・11・12日|
|---|---:|---:|
|Workerリクエスト|382,137|603,390|
|Workerエラー|129（0.034%）|156（0.026%）|
|Workerサブリクエスト|10,248|39,086|
|GA4全端末 日本PV|8,267|8,383|
|同 中国 / 香港PV|295 / 790|1,577 / 14|
|同 英国 / シンガポールPV|2 / 58|119 / 51|

- Workerリクエストは57.9%増、サブリクエストは約3.8倍。12月11〜12日だけで前週同曜日比182,596増（増分221,253の82.5%）。12日190,390件から17日77,418件に減少。各国の増減と時間的な重なりはあるが、WorkerはHTML閲覧以外も数える。GA4からWorkerの国別負荷や無効アクセスを認定しない。
- JST日〜木の全端末で12月6〜10日→13〜17日の中国は1,372→1,926 PV、英国は23→312 PV。後半の英国は285 PVがモバイル、全端末で311 PVが直接、GA4広告表示1件。中国は1,926 PV中1,924 PVが直接・未設定。英国はPCと分けてモバイルを先に照合する。
- [日次実行](https://github.com/uruhayato373/stats47/actions/runs/50389909670)は成功だが、12月17日分のZone Analyticsは権限不足、経路別CPUも403。調べた31日のGooglebot集計は全日取得不能。国別HTMLは現行の日次保存対象外。ダッシュボードも要ログイン。権限追加は既存原票 GSC-USER-ACTIONS-01 に集約する。認証情報を記録しない。
- 再検証は [Cloudflare Analytics](https://developers.cloudflare.com/analytics/graphql-api/tutorials/end-customer-analytics/) でstats47.jpに限定。保持期間内の同曜日を選び、UTCの日別・国別に利用者側からのGET、HTML、応答区分、キャッシュ状況を集計。利用できる場合のみ検証済みクローラーと参照元の有無を分ける。英国モバイルと中国PCの集中時刻・ページ種別を優先。サンプリング、欠測、国不明を明記。生のIP・UAは残さず、判別できないアクセスに遮断を適用しない。

### 追加の再集計手順

上のdesktopReportQueryの期間を2026-10-18〜2026-12-17に変更する。国別は日本・端末の指定を外す。

```bash
bingDesktopQuery() {
  desktopReportQuery --japan --filter 'sessionSourceMedium==bing / organic' --metrics screenPageViews,sessions,engagedSessions "$@"
}
bingDesktopQuery --dims date
bingDesktopQuery --dims date,pagePath
bingDesktopQuery --dims date,landingPage
bingDesktopQuery --dims date,landingPage --filter 'landingPage^=/ranking/' --filter 'pagePath^=/ranking/'
for dimensions in date,hour,countryId,deviceCategory date,countryId,deviceCategory,sessionSourceMedium
do
  node .claude/scripts/metrics/ga4-query.mjs --start 2026-11-29 --end 2026-12-17 --dims "$dimensions" --filter 'countryId=in:CN|HK|SG|GB|JP|US' --metrics screenPageViews,sessions,engagedSessions,publisherAdImpressions --format json --limit 50000
done
```
