# AdSense 改善ログ

> **2026-10-11: 新アカウント (`pub-9055416085403520`) の手動枠 11 ユニットで再開し、このログの凍結を解除した。**
> 2026-09-20〜10-10 は「恒久停止」の凍結記録だった。再開後の施策は末尾に追記する。正典は
> `docs/00_プロジェクト管理/02_収益化戦略.md` §3.1、恒久事実は `.claude/memory/project_monetization_contract.md`、
> 運用は `/adsense-improvement`、再開の手順は git の履歴。
> **再開前の施策と snapshot は旧アカウント・自動広告ありの時期の記録**で、手動枠だけの今の前後比較の基準にしない。

一覧・status の真実源は `.claude/todo/improvements.md`。ここは検証コマンド・仮説・期日の詳細ログ。
記入テンプレ: `.claude/rules/evidence-based-judgment.md` §改善ログ記入テンプレ。

## [ADSENSE-PAUSE-01] 全AdSense表示の停止 → 恒久停止（確定）

- **判断日**: 2026-08-16（オーナー明示判断）
- **デプロイ日**: 2026-08-29（PR #849 の main マージ）。2026-09-18 に `curl -s https://stats47.jp/ | grep -c "adsbygoogle\|pagead2"` = 0 で本番の配信停止を確認
- **ベースライン**: 2026-W32 finalized7d は earnings ¥130、page views 4,469、page RPM ¥29、impressions 4,152、viewability 51.7%、ad requests 16,508、coverage 36.1%。出典: `.claude/state/metrics/adsense/LATEST.md`
- **変更**: `apps/web/src/lib/google-adsense/constants.ts` の `ADSENSE_DISPLAY_ENABLED=false` をSSOTとし、環境変数の値にかかわらず script / preconnect / Auto ads / 手動枠 / AdSense fallback / 広告用の空カード・予約高を全ページで生成しない。アフィリエイト広告は対象外
- **想定する機会費用**: 現状と同程度なら AdSense 収益を週約¥130失う。UX・速度・回遊・代替収益の改善幅は未確定で、実測前に効果を主張しない
- **検証**: デプロイ直後に本番HTMLとnetworkで `pagead2.googlesyndication.com` / `adsbygoogle` / AdSense用空枠が0件であることを確認。28日後に重複しない期間で Core Web Vitals、engagement、affiliate CTR、商品導線クリック、AdSense減収を比較する
- **再開条件**: 28日実測を確認し、オーナーが明示承認した場合のみ全体スイッチを `true` へ戻す。個別ページから先に戻さない
- **実測（停止後）**: AdSense 確定7日 earnings は W32 ¥130 → W33 ¥118 → W34 ¥8、page views 4,469 → 324（`.claude/state/metrics/adsense/history.csv`）。W35 以降の snapshot は未取得
- **判定**: **確定 = 恒久停止（2026-09-20 オーナー判断）。effect ラベルは付けない。**
  - **なぜ effect ラベルを付けないか**: 28日判定に必要な比較材料が揃わなかった。代替収益として比較するはずだった**アフィリエイト実測が 2026-08-28 以降存在しない**（`AFF-MEASURE-RECOVER-01`）。Core Web Vitals と回遊についても、スクリプト停止による LCP 改善は過去の計測で確定していないため主張しない。**取れなかったものを取れたことにしない。**
  - **では何を根拠に恒久化したか**: 効果ではなく**上限金額**である。停止直前の通常週（2026-W33）は earnings ¥118 / page views 3,152 でページ RPM ¥37。現在のトラフィック（GA4 週 11,090 PV、`.claude/state/metrics/ga4/history.csv` 2026-W37）に同じ RPM を当てても月 ¥1,400〜1,800 にしかならない。月 20 万 PV まで伸びても月 ¥6,000〜7,400 の水準で、読者体験と表示速度を対価にするには見合わないとオーナーが判断した。**PV が伸びてもこの結論は変わらない**のが恒久化の理由である。
  - **再開条件は持たない**: 再開するなら収益化戦略の改訂を伴う新しい判断であり、本ログの続きではない。
  - **停止した運用**: `/fetch-adsense-data` の週次呼び出し、`/adsense-improvement` の改善ループ、weekly-review / weekly-plan の AdSense 計器と candidate 枠。週次収益は NSM（`generate-weekly-metrics-issue.mjs` の「週次収益 (NSM)」節）で追う。

---

## 診断ベースライン (2026-07-03, W26 実測)

「アクセス数の割に収益が少ない」の実測診断。データ源: `.claude/state/metrics/adsense/LATEST.md` / `snapshots/2026-W26/{overview,units,devices}.csv`。

- 収益 ¥139/週・RPM ¥53・viewability 67.7%。GSC clicks は W16→W26 で 5.5 倍 (354→1,947) だが収益は追随せず
- **原因①: 広告表示率が低い** — imp/PV 全体 0.71 (1,856/2,616)。デスクトップ 0.89、モバイル **0.37** (337/910)。lazy-load 発火が画面手前 100px + モバイル LCP 6.7s で表示前に離脱
- **原因②: モバイル収益化の欠落** — モバイル CTR 5.64% (デスクトップ 0.33%) と需要は高いのに RPM ¥30 (デスクトップ ¥66)
- 副次: footer 系ユニット viewability 49.1% / 26.2%。pages.csv 空 (ページ別収益不可視)

対応施策: ADSENSE-ANCHOR-01 / ADSENSE-LAZYLOAD-01 / ADSENSE-FOOTER-02 (multiplex化) / ADSENSE-PAGES-DATA-01。
**交絡について**: INCONTENT-01 (判定 7/12 予定だった) と ANCHOR-01 / LAZYLOAD-01 を同時投入することをオーナーが 2026-07-03 に了承 (効果分離より収益改善の速度を優先)。モバイル系統は 2026-08-02 に一括判定する。

---

### [ADSENSE-ANCHOR-01] モバイル アンカー広告の有効化 (Auto ads: アンカーのみ)

- **デプロイ日**: 未 (人間タスク: AdSense 管理画面設定のみ、コード変更なし)
- **設定手順**: AdSense 管理画面 → 広告 → サマリー → stats47.jp → 編集 → Auto ads ON → フォーマット「アンカー」のみ ON (オーバーレイ / 自動インコンテンツ / サイドレール OFF)。`AdSenseScript.tsx` は client= 付き adsbygoogle.js を既にロード済のため追加コード不要
- **想定効果**: モバイル imp/PV 0.37 → 0.8+、モバイル RPM ¥30 → ¥50+ [根拠: W26 実測でモバイル CTR 5.64% と需要は既に高く、表示回数だけが欠けている (`snapshots/2026-W26/devices.csv`)]
- **検証コマンド**: 週次 snapshot 自動取得後に `cat .claude/skills/analytics/adsense-improvement/reference/snapshots/<week>/devices.csv` — High-end mobile 行を W26 基準 (¥27 / 910PV / 337imp / CTR 5.64% / RPM ¥30) と比較
- **判定**: effect/pending (中間 2026-07-19、判定 2026-08-02)
- **未確定 / 仮説**: [仮説] アンカーは Google 側最適化で fill されるため手動枠との共食いは限定的。検証期日 2026-08-02、High-end mobile 収益が +50% 未満なら手動 in-content との共食いを units.csv で確認する

### [ADSENSE-LAZYLOAD-01] lazy-load 発火の前倒し (rootMargin 100→600px)

- **デプロイ日**: 2026-07-03 (feature/adsense-revenue-optimization)
- **変更**: `apps/web/src/lib/google-adsense/components/AdSenseAd.tsx` rootMargin デフォルト 100→600。`types.ts` JSDoc 更新
- **想定効果**: 全体 imp/PV 0.71 → 0.9+ [根拠: W26 実測 imp/PV デスクトップ 0.89 / モバイル 0.37。発火前倒しで「スクロール到達前に描画済み」となり、離脱前の imp 計上が増える]
- **検証コマンド**: `cat .claude/skills/analytics/adsense-improvement/reference/snapshots/<week>/overview.csv` — IMPRESSIONS / PAGE_VIEWS 比を W26 基準 (1856/2616 = 0.71) と比較。viewability (67.7%) の悪化有無も併記
- **判定**: effect/pending (2026-08-02、ANCHOR-01 とモバイル系統一括)
- **未確定 / 仮説**: [仮説] viewability は「表示後に見られたか」の指標のため発火前倒しの悪影響は限定的。2026-08-02 に viewability が 60% を割っていたら rootMargin を 400px に戻して再計測

### [ADSENSE-FOOTER-02] footer 低効率枠の Multiplex 化

- **デプロイ日**: 2026-07-03 (全て)
- **変更**: `types.ts` に `multiplex` format + AD_SIZES 追加、`AdSenseAd.tsx` に `data-ad-format="autorelaxed"` 描画分岐 (minHeight 300px 予約で CLS 防止)、`AdSensePlaceholder.tsx` flexible 扱い、`constants.ts` の `RANKING_PAGE_FOOTER` / `CONTENT_FOOTER` を Multiplex (slot 6137206504・横長・レスポンシブ) に差し替え。両 footer は同一ページに同時表示されないため 1 slot 共用
- **想定効果**: footer 系 viewability 49.1% / 26.2% → 60%+ [根拠: コンテンツ末尾は「読み終えた読者」が滞留する位置で、関連コンテンツ型グリッドは通常レクタングルより滞在・操作を誘発する形式 (定量根拠なし=仮説)]
- **検証コマンド**: `cat snapshots/<week>/units.csv` — footer 系ユニット行の viewability / 収益を before (W26: content-footer ¥3/49.1%、stats47-ranking ¥2/26.2%) と比較
- **判定**: pending (差し替えデプロイ後 4 週)

### [ADSENSE-PAGES-DATA-01] ページ別収益データの取得修正 (pages.csv 空)

- **デプロイ日**: 2026-07-03
- **原因 (実証済)**: PAGE_URL breakdown はページ毎に最低インプレッション閾値未満の行を返さない仕様 (Google 公式: https://support.google.com/adsense/answer/11988478 アクセス 2026-07-03)。API はエラーでなく 0 行を返すため気づかれなかった。週 1,856 imp を多数ページに分散する現状では 7 日窓で全ページ閾値未満
- **変更**: `.claude/scripts/metrics/fetch-adsense-snapshot.mjs` — pages ジョブのみ 30 日窓 (`days: 30`)、他ジョブは 7 日窓のまま
- **検証コマンド**: 次回週次 cron (`fetch-metrics-weekly.yml`、日曜 JST 20:00) 後に `wc -l .claude/skills/analytics/adsense-improvement/reference/snapshots/<week>/pages.csv` — 行数 > 1 (ヘッダのみ=1) を確認
- **判定**: effect/pending (2026-07-12)
- **未確定 / 仮説**: [仮説] 30 日窓でも 0 行なら現在のトラフィック規模で閾値未達が確定。その場合はページ別最適化は units.csv (テンプレート別) を代理指標として継続し、トラフィック増後に再確認

---

### [ADSENSE-LAZYLOAD-02] lazy-load 発火閾値のデバイス別化 (LAZYLOAD-01 の部分ロールバック)

- **デプロイ日**: 未 (実装 2026-07-12・feature ブランチ、未デプロイ)
- **背景 (実証済)**: ADSENSE-LAZYLOAD-01 で rootMargin を全デバイス一律 600px にしたが、W26→W27 実測 (`snapshots/2026-W27/devices.csv`) で逆効果が確定:
  - モバイル: imp 337→724 (+115%)・viewability 57.3%→39.1%・earnings ¥27→¥29 (+7%) = 倍増した imp はほぼ無価値
  - 全体: imp 1856→2675 (+44%)・earnings ¥139→¥128 (-8%)・RPM ¥53→¥45・viewability 67.7%→60.9% = impression dilution
  - デスクトップ: RPM ¥66→¥50・earnings ¥110→¥95 (imp は 1502→1844 に増えたのに収益減)
- **変更**: `apps/web/src/lib/google-adsense/components/AdSenseAd.tsx` — rootMargin 未指定時にデバイス別デフォルト (`DESKTOP_ROOT_MARGIN_PX=600` / `MOBILE_ROOT_MARGIN_PX=250`、判定は effect 内で `window.matchMedia("(max-width:767px)")`)。明示指定時はその値を優先。`types.ts` JSDoc 更新。呼び出し元で rootMargin を明示している箇所は無い (全 AdSense ユニットが対象)
- **想定効果**: モバイル viewability 39.1% → 55%+ [根拠: 250px は LAZYLOAD-01 前の閾値で、当時 (W25/W26) モバイル viewability は 57.3%]。viewable-CPM 回復で全体 RPM の下げ止まり〜W24 ピーク (¥55) 復帰
- **検証コマンド**: デプロイ 2 週後に `cat .claude/skills/analytics/adsense-improvement/reference/snapshots/<week>/devices.csv` — High-end mobile 行の viewability を W27 (39.1%) と比較。全体は `overview.csv` の viewability を W27 (60.9%) と比較。imp/PV が下がりすぎ (< 0.7) ていないかも監視
- **判定**: pending (モバイル系統一括で 2026-08-02。本施策は LAZYLOAD-01 の部分ロールバックのため交絡群に含める)
- **未確定 / 仮説**: [仮説] viewability 回復で CPM が戻り earnings が改善する。2026-08-02 に viewability が W27 の 39% から回復していなければ、モバイルのアンカー広告 (ANCHOR-01) との共食いを units.csv で確認する

---

### [ADSENSE-PLACEMENT-01] 手動枠 11 ユニットの配置を再開後 4 週のベースラインの後に見直す

- **デプロイ日**: 2026-10-11 (15:43 JST、新アカウント pub-9055416085403520、自動広告オフ。PR #1123 cd80b60、記事内広告の幅修正 PR #1124 bca0286)
- **想定効果**: 置かない [根拠: 停止前の自動広告込み値しか無く、手動枠だけの 4 週実測が無い。オーナー方針で目標は 4 週の実測後に置く]。参考値: W30〜W33 は GA4 PV 換算 ¥22/1,000 PV (自動広告込み)、W31 の手動枠分のみ ¥6.7
- **配置**: 停止直前の手動枠をそのまま戻した (オーナー指示「色々と試しながら計測記録改善」)。ユニットは `apps/web/src/lib/google-adsense/constants.ts`。W42〜W45 (10-11〜11-07) は配置を変えない
- **検証コマンド**: `node .claude/scripts/metrics/measure-adsense-impact.mjs` / `npm run metrics:adsense-impact`。ユニット別は `data/adsense/history-units.csv`、KPI `ad-yield` は `packages/ops/src/metrics/adsense-revenue.mjs` (AdSense 確定 7 日 × 4 週 ÷ GA4 Japan PV 28 日 × 1,000)
- **実測**: 未取得 (W42 の週次計測は 2026-10-16 以降)
- **判定**: effect/pending [期日 2026-11-14。W45 の週次計測 (11-13) の後に、効かない枠を外す・動かすを決める。動かなければ次の検証: ユニット別視認率と収益を見て枠単位で判断]
- **未確定 / 仮説**: [仮説] home のレール枠 stats47-hub-rail は幅 262px で 300×250 が入らず表示されない。検証期日 2026-11-13、検証コマンド: `data/adsense/history-units.csv` の当該ユニットの imp。モバイル手動枠 (W31 に外した記事内・フッター) を戻すかは 4 週実測後に判断
- **交絡**: AFF-IMPRESSION-ROUTING-01・AMAZON-ASSOCIATE-PILOT-01 と窓が重なる (境界 2026-10-11)
- **計測経路**: 2026-10-13 に refresh token・Client Secret・Account ID を新アカウントへ差し替え、PR #1133 で週次 workflow に前後比較を戻した。GA4 と新 AdSense のリンクも 10-13 に作成
- **週次レビュー W46 の記録 (2026-11-21)**: ベースライン 4/4 週 (W42〜W45) が揃い、効果比較は行わない (`data/effect-verdict/verdicts-2026-W46.json` の baseline-observation)。実測: W42〜W45 の AdSense 収益合計 ¥1,129、ad-yield 30.2 円/1,000 GA4 Japan PV。ユニット別 4 週合計の上位は blog-inarticle ¥204・ranking-incontent-mobile ¥160・hub-incontent ¥98、下位は ranking-table-side ¥27・sidebar-affiliate-fallback ¥19。仮説 (hub-rail は 262px で表示されない) は棄却: hub-rail の表示は W42〜W46 で 189・343・484・850・486 回。交絡: 11-01 の固定サイズ化と 11-12〜13 のオーナー決定の再構成で W46 のユニットは 47 (W45 は 12) に増え、「11 ユニットから外す」判定の前提が崩れた。判定は確定せず期日を 2026-12-05 へ移した。再現コマンド: `npm run metrics:adsense-impact`、および `data/adsense/history-units.csv` を W42〜W45 で unit_name 別に集計。
- **同時に入れた変更 (2026-11-25・オーナー決定・develop に commit、本番反映日は未定)**: ① AdSense の全枠で「広告」の表記をやめた (右レール・本文・ページ末尾・広告の段・一覧のインフィード。PR の表記は残す) ② 右レールは余白を空けず線で区切り、右レールの AdSense のセルを四辺 8px の余白 (316×266・追従は 316×616) にした ③ 追従する 300×600 の止まる位置をヘッダーの下 80px → 56px にした ④ 本文と右レールの間の 16px をなくし、右レールがある幅の本文が 16px 広がった。枠の数・順序・ユニット ID は変えていない。本番反映の週より後の数字を W42〜W45 のベースラインと比べるときは、この 4 点を交絡として扱う。効果の想定値は置かない (表記の有無・セルの寸法が収益に与える影響の過去事例がこのログに無い)。根拠: Google AdSense ヘルプ「広告のプレースメントに関するポリシー」(support.google.com/adsense/answer/1346295・2026-11-25 閲覧) は表記を義務づけず、付けるなら「広告」か「スポンサーリンク」だけと定める。**本番反映後の確認**: `/areas/01000` と `/search` のインフィードに Google 側の広告の印が出ているかを目視し、無ければインフィードだけ表記を戻す。 **反映 (2026-11-25 21:05Z・PR #1304)。確認 (2026-11-26・1440px)**: 右レールの 300×250 は 2 枠とも `data-ad-status=filled` で、ページに「広告」の文字は 0 件。インフィード (layout key つきの枠) はデスクトップ幅の `/blog`・`/areas/01000`・`/search` では描かれなかった。モバイル幅 (375px) の `/survey` で slot 9691876858 が `filled` になり、広告の中に Google 側の「広告」の印と広告の情報のマークが出ていた。インフィードの表記は戻さない。
- **週次レビュー W49 の記録 (2026-12-12)**: 判定 effect/pending 継続 (`data/effect-verdict/verdicts-2026-W49.json` は baseline-observation 4/4 週で、効果確定にしない契約)。実測: W46〜W49 の AdSense 収益 ¥858・¥784・¥1,032・¥1,197、28 日 ¥3,871 の ad-yield 74.5 円/1,000 PV (基準 30.2)。外す基準に該当する表示 100 回超の枠は無し。配置は 11-12〜13 の専用ユニット化と 12-01 のレスポンシブ化で変わっており枠の効果は切り分け不能。週 100 回未満で収益 ¥0 の枠 (area-end ほか) は標本不足で、外す案はオーナー承認待ち。次の期日 2026-12-19。再現コマンド: `grep -E "^2026-W4[6-9]" data/adsense/history.csv`。

### [ADSENSE-FORMAT-EXPERIMENT-01] 本文と右レールの枠を、幅いっぱい (上限 580px) と 300×600 に替えた前後 2 週の比較

- **デプロイ日**: 2026-11-13 (PR #1257)・2026-11-16 (PR #1277)。変更前 = W44・W45 (10-25〜11-07)、変更後 = W48・W49 (11-22〜12-05)。移行中の W46・W47 は使わない
- **想定効果**: 置かない [根拠: カードに数値目標が無い]
- **検証コマンド**: `data/adsense/history-units.csv` と `data/adsense/snapshots/<週>/page-types.csv` を週で足す
- **実測 (2026-12-17 集計・AdSense の週次記録)**:

  | 単位 | 変更前 | 変更後 |
  |---|---:|---:|
  | 全体 (自動広告込み) 1,000 PV あたり | 19.8 円 | 79.0 円 |
  | 手動の枠だけ 1,000 PV あたり | 12.0 円 | 29.1 円 |
  | 手動の枠だけ 1,000 表示あたり | 18 円 | 27 円 |
  | ランキング 1,000 PV あたり | 26.3 円 | 87.2 円 |
  | ブログ 1,000 PV あたり | 28.9 円 | 108.4 円 |
  | 県・市区町村 1,000 PV あたり | 12.3 円 | 59.8 円 |
  | テーマ 1,000 PV あたり | 13.4 円 | 42.9 円 |

  | 枠 | 変更前 (円/1,000 表示・視認率) | 変更後 |
  |---|---:|---:|
  | ランキングの記事内 | W43〜44 29 円・41%、W45 20 円・39% | 31 円・44% |
  | ランキングの右レール上段 | 9 円・47%、W45 17 円・80% | 33 円・91% |
  | ランキングの右レール下段 (300×600) | 9 円・32% | 16 円・44% |
  | ランキングの最後 | W45 12 円・40% | 27 円・45% |
  | ブログの記事内 | 40 円・61%、W45 22 円・52% | 35 円・63% |
  | 一覧・市区町村のページ末 | W45 11 円・53% | 23 円・43% |

- **枠ごとの形式の決定**: 変更後に悪くなった枠が無いので、本文は幅いっぱい (上限 580px)・右レールの最後は 300×600 のまま続け、固定 300×250 へは戻さない。ブログの記事内だけは変更前 (W43〜44 の 40 円) を下回るが、W45 の 22 円からは戻っており、差は週ごとの振れ (22〜45 円) の中にある
- **判定**: effect/pending [根拠: 前後比較は済み。ただし下の交絡があり、枠の形だけの効果とは分けられない]
- **交絡**: 自動広告を 11-04 にオンにした (全体の増加の多くはここに入る)。PV は 2 週計 35,965 から 27,427 へ減った。11 月下旬は広告単価の季節変動がありうる
- **未確定**: 表示ずれ (CLS) とスマホの広告密度は測っていない。ADSENSE-AUTOADS-TOP-CLS-01 で測る
