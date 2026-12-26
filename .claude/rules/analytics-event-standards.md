---
paths:
  - "apps/web/src/lib/analytics/**"
  - ".claude/scripts/metrics/**"
  - ".claude/skills/analytics/{ga4-improvement,fetch-ga4-data}/**"
  - ".claude/agents/{ga4-analyst,site-ux-manager,geo-analysis-curator}.md"
---
# GA4 計装イベント標準 (analytics-event-standards)

サイトの GA4 カスタムイベントと、その「GA4 カスタムディメンション登録状況」を管理する**単一ソース (SSOT) 台帳**。
計装を追加・変更する agent (`ga4-analyst` ほか UI 系) / skill / 人間はこれに従う。

> **背景 (2026-07-20)**: イベント定義は `apps/web/src/lib/analytics/events.ts` にあるが、「どのパラメータが GA4
> カスタムディメンション登録を**必要とし**、今**登録済みか未登録か**」を一覧管理する場所が無く、登録待ちが
> code コメント・doc 28・handoff にバラけていた。UI 施策 (P0-1/P0-2) の効果判定が「登録したか不明」で滞る
> のを防ぐため、登録状況をこの 1 ファイルに集約する。方式は他 rule と同じ「rule に台帳、実装は参照のみ」。

---

## 0. 二層 SSOT (どこが真実源か)

商品とテーマの往復導線 (2026-11-13、未デプロイ) は既存 `nav_click` の `nav_surface` に `theme_product` / `product_theme` を追加する。テーマからは共通の `TrackedProductLink` が送信し、LPからテーマへは `NavClickTracker` が送信する。販売先へのクリックは既存 `product_click` に `link_position=theme_product` を持ち越す。新しいカスタムディメンションは不要。未公開の改訂案のローカル確認を販売実績や公開後の計測と混同しない。

| 層 | 場所 | 役割 |
|---|---|---|
| **イベント定義 (コード SSOT)** | `apps/web/src/lib/analytics/events.ts` | 送信するイベント名・パラメータ名の実装。**ここだけがイベントを送る** |
| **登録状況 (台帳 SSOT)** | 本ファイル §2 | 各パラメータが GA4 カスタムディメンション登録を要するか・登録済みか。**管理画面タスクの追跡はここ** |
| ドメイン別の詳細 (参照) | affiliate=`affiliate-ads-standards.md §6` / home-featured=`apps/web/src/features/ranking/components/FeaturedRankings/README.md` / buzz-map=`buzz-map-standards.md` | 各ドメインの登録手順・値の意味。本台帳はこれらを**再所有せず参照**する |

- **パラメータ名はコードと GA4 で完全一致が必須**（半角・小文字・`_`）。1 文字違うと永久に紐づかない。
- カスタムディメンションは**登録後のデータにのみ適用**（遡及しない）。集計反映は 24–48h。
- 無料枠の event-scoped カスタムディメンションは最大 50 個。

---

## 1. GA4 カスタムディメンション登録手順

GA4 → 管理（歯車）→ プロパティ列「データの表示」→「カスタム定義」→「カスタムディメンションを作成」。
各ディメンションで **範囲＝イベント**、**イベントパラメータ＝§2 の「パラメータ」を厳密一致入力**。

通常はオーナーが実施する。自動化経路は
`.claude/scripts/google-admin/README.md`の承認付きGA4 Admin APIだけとし、
protected Environment、専用credential、plan token、人間承認がすべて揃うまで新しい自動登録を行わない。
PlaywrightはGSC linkとLibrary collectionのAPI非提供操作だけに使う。
権限、既存dimension削除/置換、timezone、data retention等は常に対象外。

### 登録状況を機械で確定させる (❓要確認 の解消手順)

台帳 §2 の `❓要確認` は「コード上は登録前提だが GA4 実登録を確認していない」状態で、放置すると
効果判定の前提が未確定のまま残る。次のコマンドが台帳を機械的に読み、GA4 Admin API の
custom dimension 実データと突合して確定させる (API・browser 無し・read-only。CI でも実行できる)。

```bash
npm run google-admin:audit-api
```

出力の `custom dimension 突合:` 行が verdict 別件数を出す。判定の意味:

| verdict | 意味 | 次の行動 |
|---|---|---|
| `verified-registered` | ❓ だったが実際に登録済み | 台帳を `✅登録済 (日付)` に更新する |
| `verified-absent` | ❓ で実際は未登録 | 台帳を `⏳要登録` に更新し §1 の手順で登録する |
| `ledger-claims-registered-but-absent` | 台帳が登録済みと言うのに GA4 に無い | **台帳が誤っている**。実登録を確認して是正する |
| `confirmed-absent` | ⏳要登録 のとおり未登録 | §1 の手順で登録する |

突合ロジックは `packages/ops/src/google/dimension-ledger.mjs` (pure・テスト付き)。
パラメータ名は単語境界で照合するので `ad_id` が `ad_idx` に誤マッチしない。
**推測で台帳の ❓ を ✅ に変えない** — このコマンドの実出力を根拠にする。

確認 (登録 24–48h 後): GA4「探索（自由形式）」で ディメンション＝当該パラメータ・指標＝イベント数・
フィルタ＝`eventName = <イベント>` → 値別に行が分かれれば成功（`(not set)` に潰れていれば名前ミス or 反映待ち）。

---

## 2. イベント × パラメータ × 登録状況 台帳 (真実源)

凡例: **登録** = GA4 カスタムディメンション登録が必要 / **要否×** = GA4 標準パラメータ or 登録不要 /
状態 `✅登録済 (日付)` = 実登録を確認済 / `⏳要登録` = 登録が要るが未登録 / `❓要確認` = コード上は登録前提だが GA4 実登録を未確認。

| イベント | 関数 (events.ts) | 登録が要るパラメータ | 状態 | ドメイン所有 |
|---|---|---|---|---|
| `nav_click` | `trackNavClick` | `nav_label` / `nav_surface`（`nav_href` は任意） | ✅登録済 (2026-07-20) | UI (P0-1) |
| `nav_impression` / `nav_click` (関連記事) | `trackNavImpression` / `trackAutoNavClick` | `nav_label` / `nav_surface` / `card_variant` | ✅登録済 (既存登録を再利用: `nav_*` は 2026-07-20、`card_variant` は 2026-09-26)。追加登録なし。実装 2026-11-12、本番送信・週次実測は反映後に確認 | `RELATED-ARTICLES-BASELINE-01` |
| `rail_click` | `trackRailClick` | `rail_widget` / `rail_slot`（`rail_href` は任意） | ✅登録済 (2026-07-20) | UI (P0-2) |
| `affiliate_click` | `trackAffiliateClick` | `affiliate_vertical` / `affiliate_category` / `link_position` / `experiment_id` / `variant_id` / `creative_size` | **✅登録済 (2026-07-06)** | `affiliate-ads-standards.md §6` |
| `affiliate_click` (ad_id のみ) | `trackAffiliateClick` | `ad_id` | **✅登録済 (2026-07-28)** — google-admin Playwright runner で `Affiliate ad ID` (scope=Event, param=`ad_id`) を実登録・reload 後に画面 verify (最終変更日 2026年7月28日)。集計反映は 24-48h・非遡及のため、API で `customEvent:ad_id` が引けるのは反映後 | `affiliate-ads-standards.md §6` |
| `affiliate_impression` | `AdImpressionTracker` | `affiliate_vertical` / `affiliate_category` / `link_position` / `experiment_id` / `variant_id` / `creative_size` | **✅登録済 (2026-07-31 API確認)** — dimensionはparameter名に紐づき、イベント名改名後もlive定義に存在 | `affiliate-ads-standards.md §6` |

> **★2026-08-04: impression 計装の欠落を是正した (分母の系統的欠測)。** それまで
> `AdImpressionTracker` を通していたのは `BannerAd` と `AffiliateTextAdList` の 2 系統だけで、
> **`NativeAffiliateRow` / `FurusatoNozeiCard` / `RakutenItemsCard` の 3 つはクリック
> (`TrackedAffiliateLink`) だけを送り impression を送っていなかった**。native 枠は blog /
> ranking / category / survey / tag / themes / home / compare / 市区町村とほぼ全ページ種別に
> 出るため、**分子にクリックが入り分母に impression が入らない**状態で CTR が系統的に歪んでいた
> (2026-08-02 の 28 日実測では impression 3,400 に対し native 枠の行が 1 つも存在しない)。
> 3 コンポーネントを計装し、アフィリエイト広告を描画する全 9 コンポーネントが計測対象になった。
>
> 併せて **`affiliate_vertical` の汚染も是正した**。native 枠は `trackingCategory`
> (例 `category-landweather` / `survey-<key>` / `home`) を計測 category に渡しており、
> 10 軸外の値が `affiliate_vertical` に流れていた (実測で "other" バケットが imp の 61% を占有)。
> 解決層 `ResolvedAffiliateBanner` に `vertical` を持たせ、描画側はこれを送る。ページ文脈は
> `link_position` (例 `category-native`) が担うため情報は失われない。
>
> **この是正の前後で impression 数と CTR は不連続になる** (計装漏れが埋まるため impression は
> 増え、CTR は下がる)。2026-08-04 より前の窓と比較しないこと。効果判定は是正後 2 週間の
> 実測が揃ってから行う (`.claude/rules/evidence-based-judgment.md`)。
| `cta_click` | `trackCtaClick` | `link_position` | ✅登録済 (2026-07-31 API確認) | buzz-map §7.3 / ファネル |
| `cta_click` | `trackCtaClick` | `cta_id` / `target_type`（content_id・target_key はどの呼び出し元も送っていないので登録しない。2026-09-26 確認） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | buzz-map §7.3 / ファネル |
| `home_featured_impression` / `home_featured_click` | `trackHomeFeatured*` | `experiment_id` | ✅登録済 (2026-07-31 API確認) | `apps/web/src/features/ranking/components/FeaturedRankings/README.md` |
| `home_featured_impression` / `home_featured_click` | `trackHomeFeatured*` | `card_variant` / `slot` / `experiment_variant` | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | `apps/web/src/features/ranking/components/FeaturedRankings/README.md` |
| `ranking_view` | `trackRankingView` | `ranking_key` / `category_key` / `area_type` / `year_code` | ✅登録済 (2026-07-31 API確認) | ranking |
| `file_download` | `trackCsvDownload` | `ranking_key` / `year_code`（`file_name`/`file_extension` は GA4 標準） | ✅登録済 (2026-07-31 API確認) | ranking |
| `csv_download_purpose` | `trackCsvDownloadPurpose` | `download_purpose`（値は work・study・media・personal・other の固定語彙。`ranking_key` は登録済み） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | ranking / 行政資料 (`CSV-DL-INTENT-SURVEY-01`) |
| `page_view` | `pageview` (`pageview.ts`) | `pv_trigger` / `theme_slug` / `area_code`（`content_group` は GA4 標準、`ranking_key`・`category_key` は登録済み） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | 全ページ (`GA4-FULL-MEASUREMENT-01`) |
| `ui_interaction` | `trackUiInteraction` | `ui_action` / `ui_target`（値は `UI_ACTIONS`・`UI_TARGETS` の固定語彙） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | 全ページ |
| `read_progress` | `trackReadProgress` | `progress`（25・50・75・100） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | 全ページ |
| `search_result_click` | `trackSearchResultClick` | `result_type` / `result_position` | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | 検索 |
| `product_impression` / `product_click` | `trackProductImpression` / `trackProductClick` | `product_destination` / `product_id`（`link_position`・`cta_id` は登録済み） | ✅登録済 (2026-11-03 GA4 管理画面で作成し、カスタム定義の一覧で 2 件を読み戻して確認。`audit-api` の突合も confirmed-registered)。キーイベント `product_click` も 2026-11-03 に Admin API (`applyCreateKeyEvent`、ローカルの鍵・オーナーの指示) で作成し、読み戻しで確認 (`keyEvents/16259309748`) | 商品送客 (`PRODUCT-REFERRAL-MEASURE-01`) |
| `contact_click` | `trackContactClick` | `link_position` は登録済み（key event 候補） | 要否× | 行政資料 |
| ユーザー単位 `declared_purpose` | `setDeclaredPurpose` | `declared_purpose`（USER scope。値は CSV 後アンケートの固定語彙） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | 行政資料 |
| `geo_analysis_view` | `trackGeoAnalysisView` | `analysis_slug` / `geography`（`analysis_id` は slug と重複、`data_version` は分析価値が低いので登録しない） | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | geo M1 |
| `geo_map_interaction` | `trackGeoMapInteraction` | `analysis_slug` / `geography` / `interaction_type` / `area_code` | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | geo M1 |
| `geo_region_select` | `trackGeoRegionSelect` | `analysis_slug` / `geography` / `area_code` | ✅登録済 (2026-09-26 Admin API で作成・audit-api で確認) | geo M1 |
| `geo_compare_add` | （削除済み） | 送信しない。呼び出す部品がどのページにも無かったので、2026-10-28 に送信関数を削除した。比較 UI を作るときに送信関数とこの行を戻す | 要否× | geo M1 |

`geo_map_interaction.interaction_type`は県地図の`select-prefecture` / `clear-prefecture`に加え、
Geo証拠階段の`stage-population` / `stage-overlap` / `stage-audit`、公共施設分析専用の`stage-facilities`を許可する。自由入力値は送らない。
| `year_change` / `area_type_change` | `trackYear*` / `trackAreaType*` | `ranking_key` ほか（分析頻度低・登録は任意） | 任意 | ranking |
| `search` | `trackSearch` | `search_term` は GA4 推奨イベント標準（要否×） | 要否× | 検索 |
| `search_no_results` | `trackSearchNoResults` | `search_term`（同上）。結果が 0 件のページを開いたとき 1 検索語につき 1 回。検索から次のページへ進んだ数は `search_result_click` で別に読む | 要否× | 検索 |
| `share` | `trackShare` | `method` / `content_type` / `item_id` は GA4 標準（要否×） | 要否× | 共有 |
| `page_not_found` | `trackNotFound` | `page_path` / `page_referrer`（登録不要・レポート可） | 要否× | 監視 |

> **商品詳細 LP の配置別計測 (2026-11-12)**: `ProductPurchase` は登録済み `cta_id` に `product_detail_top` / `product_detail_bottom` を入れ、`product_impression` と `product_click` の双方で送る。`link_position` は詳細へ来る前の導線（直接流入は `product_detail`）を維持する。表示は画像・ボタンを含む案内全体が50%以上・1秒連続見えた場合にマウントごと1回。画像とボタンの表示を重複計上しない。週次 `product-referrals` は `cta_id` 列で配置別に記録する。配置ごとのクリック率は同じ `cta_id` の表示を分母にし、従来の案内表示（`cta_id` 未設定）とは合算しない。計測開始はデプロイ後。上下の比較だけで画像の有無による効果を断定せず、note上の購入成立とも区別する。

> **楽天市場のカードの計測 (2026-11-06 撤去)**: `rakuten-items` と `*-furusato-*`・`rakuten-*` の `link_position` は過去の記録にだけ残る。
> **nav_surface の値追加 (2026-12-09・人口が近い市区町村)**: 市区町村ページの「人口が近い県内の市区町村」の表
> (`CityNeighborsSection`) のクリックに `city_neighbors` を送る。`nav_label` は `city:<5 桁コード>`。登録済み `nav_surface` /
> `nav_label` の値追加なので GA4 の登録は要らない (MUNI-CITY-PAGE-SNIPPET-01 ③)。

> **nav_surface の値追加 (2026-11-24・名前の無かったサイト内リンク)**: NAV-CLICK-COVERAGE-01 ① (4db50ce7d)。
> カードの見出し行の操作 (`data-slot="card-action"`。「すべて見る」など) は、外側に導線名が無ければ共通のクリック監視が
> `card_action` で送る (外側の導線名を優先)。運営者のカード (体験記を読む・運営者について) は `operator_profile`
> (`nav_label` は `operator:story` / `operator:about`)。`/municipalities` の「公開中のテーマ」のカードは既存の
> `municipalities_theme` を使い、`nav_label` は `municipality-theme:<slug>`。登録済みの `nav_surface` / `nav_label` に
> 値を足すだけで、新しいカスタムディメンションは不要。本番での送信は反映後に確かめる。
> 2026-12-02 のオーナー決定で運営者のカードから「体験記を読む」を外したので、`operator:story` は反映日以降は送られない (過去の記録には残る)。
>
> **nav_surface の値追加 (2026-09-15・県ページ回遊導線)**: 都道府県ページ右レールの
> 共通カテゴリ一覧を `area_sidebar` として追加した。登録済み `nav_surface` / `nav_label` の
> 値追加であり、新しい custom dimension はない。

> **nav_surface の値追加 (2026-10-07・同じ指標を使うテーマ)**: ランキングの右レール「この指標を使うテーマ」
> (`RailLinksCard`) のクリックに `ranking_theme` を送る。`nav_label` はテーマ名。登録済み `nav_surface` /
> `nav_label` の値追加で、新しい custom dimension は無い。

> **nav_surface の値追加 (2026-10-08・ランキングから地域分析へ)**: ランキングの右レール「この指標の地域分析」
> (`RailLinksCard`) のクリックに `ranking_geo` を送る。`nav_label` は分析名。登録済み `nav_surface` /
> `nav_label` の値追加で、新しい custom dimension は無い。

> **nav_surface の値追加 (2026-09-17・レール UI 契約統一)**: `/ranking` 左レールのカテゴリ導線を
> `ranking_category` として分離した (従来 `home_category` に混入していた)。`/geo` 右レールに
> `geo_sidebar` を追加した。どちらも登録済み `nav_surface` / `nav_label` の値追加で、新しい
> custom dimension は無い。

> `❓要確認` は「code コメントで登録前提と書かれているが、GA4 管理画面での実登録を確認していない」状態。
> `.claude/rules/evidence-based-judgment.md` に従い、GA4 で実登録を確認したら `✅登録済 (日付)` に更新する。
> 推測で `✅` にしない。
>
> **2026-07-31 API監査**: GA4 Admin API `properties.customDimensions.list`を
> `GOOGLE_SERVICE_ACCOUNT_KEY_JSON`のread-only認証で実行し、live custom dimension 16件を取得した。
> 台帳とのexact parameter突合で上表の7 parameterが未登録、その他の`❓要確認`は登録済みと確定した。
> 実行層の恒久API契約は`.claude/scripts/google-admin/README.md`、登録待ちは本台帳で追跡する。
>
> ## ✅ 解消: `ad_impression` の衝突 → `affiliate_impression` へ改名 (2026-07-28)
>
> **改名日: 2026-07-28。** 以下は改名前の実測記録 (経緯として保持する)。
> **★2026-10-11 追記**: AdSense を新アカウントで再開した。GA4 との AdSense 連携を張り直すと `ad_impression` が
> 再び AdSense から自動生成されるので、改名 (`affiliate_impression`) はそのまま必要である。
> **★2026-09-20 追記**: AdSense を恒久停止したので衝突源そのものが消えた。ただし改名は戻さない
> (時系列の連続性を壊さないため)。`affiliate_impression` が引き続き唯一のイベント名である。改名後は
> `affiliate_impression` が自前 impression の唯一のイベント名で、AdSense が生成する
> `ad_impression` とは名前空間が分かれている。**改名日より前の窓では `affiliate_impression` は
> 0 件になるのが正しい**ので、`fetch-affiliate-ga4.cjs` は 2026-07-28 以降に絞って読むこと。
>
> ---
>
> **(改名前の記録) 自前のアフィリエイト impression 計測 (`AdImpressionTracker`) が使っていた
> `ad_impression` は、GA4 の AdSense 連携が自動生成するイベント名と同じ**だった。実測で衝突が確定した:
>
> ```
> ad_impression × adSourceName (直近7日) → "Google AdSense account (pub-7995274743017484)" = 3,346 件 (総数と完全一致)
> ad_impression × adUnitName             → サイドバー右上 1,148 / stats47-ranking 738 / 広告 351 …
> ad_impression × adFormat               → ON_PAGE 2,362 / INTERSTITIAL 807 / SHOPPING_LINK 53 …
> ```
>
> - **自前イベントは 1 件も記録されていない** (AdSense 分の 3,346 が総数と一致するため残余ゼロ)。
>
> **原因は 2 つある (2026-07-27 に切り分け済)。**
>
> **原因① `AdImpressionTracker` の発火順バグ (これが 0 件の主因) — ✅ 2026-07-28 修正済** —
> `apps/web/src/features/ads/components/AdImpressionTracker.tsx` の timer で
> **`firedRef.current = true` を `if (window.gtag)` ガードより前に実行**している。gtag は
> `GoogleAnalytics.tsx` で `strategy="afterInteractive"` 遅延読み込みなので、初期表示から画面内にある
> 広告 (サイドバー等) は交差後 1 秒で発火し、その時点で gtag 未定義だと**送信されないまま「発火済み」に
> なり永久に失われる** (再試行なし)。`nav_click` が正常なのはユーザー操作 = gtag 読込後だから。
> **修正 (実施済)**: `send()` が gtag 送信に成功したときだけ `firedRef` を立て、未準備なら
> 500ms 間隔で最大 10 回リトライする (合計 ~5 秒)。**ガードの単純撤去は不可** (gtag 未定義で例外になる)。
>
> **原因② イベント名が GA4 予約名** — `ad_impression` は公式の reserved event names に含まれる
> ([Reserved event names](https://support.google.com/analytics/answer/13316687)、アクセス 2026-07-27)。
> ただし**予約名でも送信が通る場合はある**: 同じ予約名の `file_download` は自前パラメータ `ranking_key`
> ごと正常に届いている (28日で 273 件・内訳取得可)。よって「予約名だから破棄」とは**断定できない**。
> それでも改名は必要で、理由は破棄ではなく**AdSense 連携が同名イベントを大量生成するため自前分と
> 区別できず分析不能**になること (`adSourceName` で分離しようとしても残余ゼロで検証不能)。
> `affiliate_click` は予約名でなく正常に動いているので `affiliate_impression` への改名が安全。
> - 改名前は **affiliate の CTR は分母が存在せず計測不能**だった。当時「CTR 0.079%」等と報告された値は
>   **アフィリエイトの click を AdSense の impression で割った無意味な数字**なので採用してはならない。
> - **対処 (✅ 2026-07-28 実施)**: 自前イベントを `affiliate_impression` へ改名して名前空間を分離し、
>   `fetch-affiliate-ga4.cjs` の `EVENTS` も追従した。**履歴の分断は実質ゼロ** — 自前 `ad_impression` は
>   0 件だったため失う時系列が無い。**デプロイ 24-48h 後に `fetch-affiliate-ga4.cjs 7` で
>   `affiliate_impression` が 0 件でなく `affiliate_vertical` 別に内訳が割れることを確認する**
>   (割れなければ dimension 再登録が必要 = 下記の想定が誤り)。
> - `affiliate_vertical` / `affiliate_category` / `link_position` / `creative_size` / `experiment_id` /
>   `variant_id` は **2026-07-06 に登録済** (GA4 管理画面で確認)。**未登録は `ad_id` のみ** — GA4 API が
>   `customEvent:ad_id` を invalid dimension として拒否するため、案件別 CTR は登録するまで取れない。
>   カスタムディメンションは**イベント名ではなくパラメータ名**に紐づくため、イベント改名では
>   再登録不要と考えている (未検証・上記の確認で判定する)。
> - 取得コマンド: `node .claude/scripts/ads/fetch-affiliate-ga4.cjs [days]`。
> - 保存schemaはv3。`overview`（ad/vertical/position）、`experiments`、`pages`を独立配列で持ち、
>   `reportQuality`もreport別に保持する。一つのfallback成功で他の欠損を隠さない。
> - portfolio/pilot判定はv3だけを受理する。旧schema、variant report欠損、page report欠損は0件へ丸めず
>   measurement gate blockedとする。
>   **窓が登録日 (2026-07-06) または改名日 (2026-07-28) より前に伸びると (not set) / 0 件が混ざる**ので、
>   それ以降に絞って読むこと。
>
> **nav_label の値変更 (2026-07-20)**: R1 (ヘッダー IA 再編) で mobile drawer のラベルを
> desktop に統一した (「地域の特徴」→「都道府県」/「ブログ」→「統計ブログ」)。`nav_label` は
> 表示ラベルをそのまま送るため、この日以降 surface 間で値が揃う。効果判定で 2026-07-20 前後の
> `nav_label` 値の連続性が切れる点に注意 (旧値は drawer のみに存在)。
>
> **nav_surface の値追加 (2026-07-23・AREAS-DIRECTORY-UX-01)**: `/areas` の県選択導線に
> `areas_search` / `areas_list` / `areas_map` を追加した。既存 GA4 custom dimension `nav_surface`
> の**値追加**であり新しい dimension は増やしていない (登録済 dimension のまま内訳が増える)。
> `/areas` の選択率を導線別 (検索/一覧/地図) に判定する際はこの 3 値を使う。県名は `nav_label`、
> 遷移先は `nav_href` (`/areas/<5桁code>`)。`trackNavClick` の呼び出し元は `AreaSearch` /
> `AreaSelectionPanels` (`apps/web/src/features/area-profile/`)。
>
> **theme_kpi_switcher の送信条件変更 (2026-08-06)**: テーマページの指標カードを
> 単一選択 (タブ) から複数チェックへ変えた。`nav_click` は**チェック ON のときだけ**送る
> (OFF は関心の表明ではなく、送ると ON/OFF が相殺されて「どの指標が見られたか」が読めない)。
> 既存 dimension の値追加ですらない (surface 値は不変) が、**同一セッション内の送信回数が
> 増える** — 1 カードで複数指標をチェックできるようになったため。2026-08-06 前後で
> `theme_kpi_switcher` の件数を単純比較しないこと。

> **nav_surface の値追加 (2026-08-05)**: category ページ左のカテゴリナビに
> `category_sidebar` を追加した (既存 `nav_surface` dimension の**値追加**・新 dimension なし)。
> home の左ペインと同じ `PortalCategoryGrid` を別配置で使うため、既定の `home_category` の
> ままだと **home の click と混ざって導線別の内訳が取れなくなる**。`TrackedPortalCategoryLink`
> に `surface` prop を足し、home 側は未指定で挙動不変。値は `trackNavClick` の union で縛る。
>
> **nav_surface の値追加 (2026-08-22)**: category ページ本文の関連記事カードに
> `category_blog` を追加した。home と共通の `PortalBlogCard` を使う一方、home のブログ導線と
> category 内の関連記事導線を混在させずに内部 CTR を比較するための値追加である。
>
> **nav_surface の値追加 (2026-08-22・survey taxonomy)**: ranking / category / theme / blog から
> 調査ハブへ向かう `ranking_survey` / `category_survey` / `theme_survey` / `blog_survey` と、
> 調査ハブからコンテンツへ戻る `survey_ranking` / `survey_theme` / `survey_blog` /
> `survey_category` を追加した。
> いずれも登録済み `nav_surface` / `nav_label` の値追加で、新しい custom dimension は無い。
> 週次 GA4 snapshot は Japan-only の `survey_ranking` を `survey-navigation.csv` に保存し、
> survey portfolio の `metrics.internalNav.rankingOutboundClicks` を非重複56日で集計する。
>
> **nav_surface の値追加 (2026-09-25・データ出典の統一)**: ページ末尾の「データ出典」
> (`DataSourceList`) から調査ページ・e-Stat 統計表・外部データセットへ進む導線に
> `blog_source` / `ranking_source` / `municipality_source` / `geo_source` を追加した。
> 右レールの調査カード (`*_survey`) と混ぜると「出典欄から一次資料を開いたか」が読めなくなるため別の値にした。
> 登録済み `nav_surface` / `nav_label` の**値追加**で新しい custom dimension は無い。
> `nav_label` は調査なら surveyId、統計表・データセットなら表名 (外部 URL は `nav_href` に入る)。
>
> **nav_surface の値追加 (2026-09-25・ブログ本文のランキングカード)**: 記事の図の直下に置く
> `<source-link>` を地図 + 上位3県のカード (`RankingLinkCard`) に変え、クリックを
> `blog_ranking_card` で送る。`nav_label` は rankingKey。登録済み `nav_surface` / `nav_label` の
> **値追加**で新しい custom dimension は無い。変更前はこのカードに計装が無かったので、
> 変更前後の比較は GA4 の値ではなく週次 `internal-transitions.csv` (referrer) の
> `blog,ranking` 行で行う (2026-W38 実測 730)。この行はページ種別単位の集計で、右レールの
> 関連ランキング等からの遷移も含むため、カード単独の効果ではなく blog → ranking 全体の変化として読む。
>
> **nav_click の既定を「全部送る」に反転 (2026-09-26・NAV-CLICK-COVERAGE-01、未デプロイ)**: ルートレイアウトの
> `NavClickTracker` が、サイト内リンクのクリックを 1 か所で拾って `nav_click` を送る。導線名は外側の `data-nav-surface`
> (無ければ `unlabeled`)、ラベルは `data-nav-label` (無ければ行き先のページ種別)。部品側が同じクリックで
> `trackNavClick` を送ったときは重ねて送らない。`data-click-owner` の領域 (`rail_click` / `cta_click` /
> `home_featured_click`) と外部リンクは送らない。`nav_surface` に `blog_toc` / `unlabeled` と、全ページ共通の領域の
> `footer` / `breadcrumb` / `tag` / `blog_body` (ブログ本文中のサイト内リンク) を追加 (登録済み dimension の値追加)。
> **デプロイ日を境に `nav_click` の件数は大きく増える** (これまで記録されていなかったリンクが数えられるため。
> 2026-08-23〜09-19 の実測でサイト内移動 11,319 件に対し記録は約 2 割)。デプロイ前後の件数を単純比較しない。
> 増え方がサイト内移動 (`internal-transitions.csv`) を大きく超えたら二重送信を疑う。
>
> **nav_surface の値追加 (2026-09-27・県の「特徴」)**: 県ページと市区町村ページの「特徴」一覧 (`AreaHighlightList`) の
> リンクに `area_highlights` を追加 (`AREA-HIGHLIGHTS-SSOT-01`)。登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **nav_surface の値追加 (2026-10-19・導線名なしの上位部品、NAV-CLICK-COVERAGE-01、未デプロイ)**: W41 の計測で `nav_click` の 53.9% が
> `unlabeled` だったので、部品側の送信も導線名も持たない上位の部品に導線名を付けた。ランキングの順位表の県名 (`RankingDataTable`) =
> `ranking_table`、「相関が高い指標」(`CorrelationSectionClient`) = `ranking_correlation`、「同カテゴリの関連ランキング」(`RelatedRankingsGrid`) =
> `ranking_related`、県データブックの指標 (`RankedKpiGrid` / `GenderPairedKpiGrid`) = `area_databook`、カテゴリ・調査の全件一覧
> (`CategoryRankingTable`) = `category_ranking_list`、Geo の出典データ一覧 (`GeoSourceNavigationList`) = `geo_source_list`。
> 送信は共通のクリック監視だけが行い (部品側の `trackNavClick` は足していない)、属性は `navSurfaceProps()` (`NavSurface` で型を縛る) で付ける。
> 登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。**デプロイ日を境に `unlabeled` の件数が減り、上の値が増える**
> (クリックの総数は変わらない)。デプロイ前後の `unlabeled` を単純比較しない。
>
> **nav_surface の値追加 (2026-10-19・作り方の 1 行、RANKING-MAKING-OF-LINK-01、未デプロイ)**: 食の雑学ランキング上位 5 件 (`RANKING_MAKING_OF_KEYS`) の出典の欄の下に、
> 無料の連載 `/blog/cc-estat-01-setup` への 1 行 (`RankingMakingOfLink`) を置き、`ranking_making_of` で数える (`nav_label` = `cc-estat-01-setup`)。
> 登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **nav_surface の値追加 (2026-10-21・市区町村の回遊、MUNI-PAGE-QUALITY-01、未デプロイ)**: 都道府県ランキングの右レール
> 「この指標を市区町村で見る」(`RelatedContentNavigation`、関係 `sameMetric`) に `ranking_municipality`、市区町村ランキングの
> 「同じ指標のランキング・記事・テーマ」と市区町村ページの「この市区町村のデータを読み解く記事」に `municipality_related` を付けた。
> 市区町村ページの見出しの指標・分野別の表は県データブックと同じ `area_databook`、特徴は `area_highlights` を使う (ページの path で県と分かれる)。
> 登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **サイドバーの項目の変更 (2026-10-28・未デプロイ)**: 主要ナビを内容の種類 (ランキング・テーマ・地域・地域分析・統計ブログ) だけにし、
> 「市区町村」「調査」「地域間比較」「すべてのテーマ」を外した (調査・地域間比較はフッターの `footer` で数える)。「都道府県」は「地域」に改名、
> テーマは主要ナビの直後で 5 系統を既定で開き、カテゴリは既定で閉じた。`nav_surface` は `sidebar` / `sidebar-mobile` のままで、`nav_label` の値が変わる。
> デプロイ前後のラベル別の件数を単純比較しない。
>
> **サイドバーの項目の変更 (2026-10-31・地域の 3 段)**: 「地域」を全国 (`/japan`)・都道府県 (`/areas`)・市区町村 (`/municipalities`) の
> 3 段を開閉できる項目にし、`nav_label` に「全国」「都道府県」「市区町村」が加わる (「地域」は開閉のボタンになりクリックを送らない)。
> テーマページの帯をパンくずと地域の Sheet に替え (`theme_region` は今までどおり)、市区町村の比較の現在地を地域の段に寄せた。
> 登録済み `nav_surface` / `nav_label` の値の変化で新しい custom dimension は無い。デプロイ前後のラベル別の件数を単純比較しない。
>
> **nav_surface の値追加 (2026-10-28・県名×市区町村ランキング、MUNI-PREF-RANKING-ROUTE-01、未デプロイ)**: 新設した
> `/municipalities/ranking/<key>/<県コード>` への導線 (全国版の「都道府県別に見る」・県別ページ同士の 47 県リンク・県ページの
> 「県内の市町村ランキング」) に `municipality_prefecture` を付けた (`MunicipalityPrefectureLinks` / 県ページの `RailLinksCard`)。
> 送信は共通のクリック監視だけが行う。`nav_label` は県名または指標名。登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **nav_surface の値追加 (2026-11-14・Geo への導線、NAV-CLICK-COVERAGE-01、未デプロイ)**: 10-20〜10-31 の導線名なし 4,530 件のうち
> 行き先が geo のものが 1,085 件あった。開発サーバーの `/geo` 配下 19 ページの HTML で数えると、`/geo` へのリンクのうち導線名の無いものは
> 639 本で、ページ本文のリンクのほぼすべてだった。次の 5 つを付け、同じ 19 ページで 7 本 (本文中の単発のリンク) まで減らした。
> `geo_analysis_list` = 分析ページへの入口 (`/geo` のカード `GeoAnalysisCards`・県別比較への入口、分析ページ末尾の「関連する地域分析」、
> `/geo/method`・`/geo/data-catalog`・`/geo/history` の一覧、`/geo/compare` の問いのカード `GeoDecisionExplorer`、単体 GIS の「このデータを重ねて読む」)。
> `geo_pref_table` = 県別の表から県の地図・検算データへ (`GeoCrossAnalysisArticle`・`GeoPublicFacilitySummary`・交通網の変遷 `InfraHistoryExplorer`)。
> `geo_evidence` = 検算・途中データ・方法への導線 (`GeoSpatialEvidenceExplorer` の地図の下の 3 本、`GeoContentPublicationSection`、土砂災害・豪雪・公共施設の要約の下)。
> `geo_layer_list` = 単体 GIS への入口 (`GeoLayerCards`・`GeoSourceLinkCard`・分析ページの「まず単体で見る」)。
> `geo_map_control` = 地図の表示の切り替え (`/geo/map` の範囲・背景・重ねるもの、交通網の変遷の範囲)。クエリやパスが変わるリンクなので数えるが、ページを読み進める回遊とは分けて読む。
> 送信は共通のクリック監視だけが行う。`nav_label` は記事カード型 (`ArticleTeaserCard`) だけ題名、ほかは行き先のページ種別 (`geo`)。
> 土砂災害・豪雪・公共施設の要約はテーマページにも出るので、同じ値がテーマページからも送られる (ページの path で分かれる)。
> 導線名が付いたので、分析ページの「一次資料と判定方法」(`#methods`。同じページ内の移動) も `geo_evidence` で数えるようになる。
> 登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **行き先の無いリンクを送らない (2026-11-14・NAV-CLICK-COVERAGE-01、未デプロイ)**: Leaflet の地図の拡大・縮小は `<a href="#" role="button">` で、
> 押してもページは移らない。共通のクリック監視は `href="#"` を今いるページへの移動と解釈し、`unlabeled` (ラベルは今いるページの種別) で送っていた
> (`#見出し` は送らない規則だったが、`#` だけだと URL の hash が空になり規則を通り抜けた)。`href` が `#` で始まるリンクは、導線名が無ければ送らないようにした。
> Leaflet の地図は Geo の分析・単体 GIS のほか他のページ種別にもあるので、**デプロイ日を境に `unlabeled` が減る**。どれだけ減るかは未計測:
> 2026-W44 の記録では `unlabeled` × `geo` が 1,959 件、同じ 28 日の geo → geo のページ移動 (`internal-transitions.csv`) が 196 件で、
> ページ移動を伴わないクリックが多いこととは整合するが、拡大・縮小の件数そのものは `nav_href` 別の集計を取っていないので分からない。
> **[仮説]** `unlabeled` × `geo` の多くは地図の拡大・縮小だった。**検証コマンド**: デプロイ前の期間で
> `node .claude/scripts/metrics/ga4-query.mjs --start 2026-10-20 --end 2026-10-31 --dims customEvent:nav_surface,customEvent:nav_href,pagePath --metrics eventCount --filter 'eventName==nav_click' --japan`
> を取り、`unlabeled` のうち `nav_href` が `pagePath` と同じ行の件数を数える (`nav_href` が GA4 に未登録で取れなければ、デプロイ後 2 週の `nav-click-surfaces.csv` の `unlabeled` × `geo` で読む)。
> **検証期日**: デプロイから 2 週後の土曜の週次計測。**期日後の判定**: 同じ行が `unlabeled` × `geo` の半分以上なら仮説を支持、2 割未満なら棄却して、残った `unlabeled` を `nav_href` 別に読み直す。
>
> **nav_surface の値追加 (2026-11-23・NAV-CLICK-COVERAGE-01)**: 本番の 10 ページで全リンクに合成クリックを送り、送られた `nav_surface` を数えた
> (手動の `trackNavClick` を持つ部品は共通の監視が重複を除くので、DOM を数えるだけでは実際の `unlabeled` が分からない)。`unlabeled` は
> 県のページ 80・市区町村のページ 64・`/municipalities` 31・カテゴリ 11・トップ 8・ランキング 6・ブログとテーマ各 3・調査 1 本だった。
> 多い部品に次の値を付けた: `area_cities` = 県・市区町村ページの「◯◯の市区町村」一覧 (`CitiesNavCard`)、`ranking_same_survey` = ランキングの右レール
> 「同じ調査のランキング」(`SurveyCard`)、`scope_nav` = 地域単位の切り替え (`StatisticsScopeNav`)、`category_featured` = カテゴリの注目ランキングの
> カルーセル (`HorizontalCardCarousel` の `navSurface`)。サイドバーのロゴは `sidebar`、県ページの Geo のカードは `geo_analysis_list` / `geo_evidence` にした。
> (`ranking_same_survey` は 2026-12-25 に一覧ごと外し、以後は送らない。右レールの分野の入口は `ranking_category` で数える。
> 分野の一覧の `rail_click` × `related-rankings` も同日で止まる)
> 登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。残る `unlabeled` は、カードの見出しの「すべて見る」(`card-action`)・
> `/municipalities` のテーマのカード・ブログの体験記と運営者のカードなど、1 ページに 1〜6 本のもの。
>
> **nav_surface の値追加 (2026-11-23・ブログの追従する目次)**: 記事ページの右レールで、追従する広告のすぐ下に追従する目次
> (`RailArticleToc`) を足し、クリックを `blog_toc_rail` で数える (`nav_label` は見出しの文)。本文の上の目次 (`blog_toc`) と分けて、
> 右レールの目次が読まれているかを比べるため。本文の上の目次は同じ日に、見出し 5 件以上の記事で最初の 3 件だけを見せる形に変えたので、
> 反映日の前後で `blog_toc` の件数を単純比較しない。登録済み `nav_surface` の**値追加**で新しい custom dimension は無い。
>
> **ui_interaction の値と送信の追加 (2026-12-26・表のページ送りと地図・表の切り替え、未デプロイ)**: 表のページ送りのボタンを
> `ui_action=page_change` / `ui_target=table` で数える (全国版の市区町村ランキングの全件の表・カテゴリと調査のランキング一覧・
> テーマの文化財の一覧。ボタン 1 回で 1 件。絞り込みで 1 ページ目へ戻る動きと戻る操作の復元では送らない)。地図・表の切り替え
> (`tab_switch`) は共用の `MapTableSplit` が送るように移し、送っていなかった市区町村ランキングも数える。登録済み
> `ui_action` / `ui_target` の値追加で新しい custom dimension は無い。**デプロイ日を境に** `tab_switch` の `content_group=municipality_ranking`
> と `page_change` が現れる (それ以前の 0 件は未計測で、使われていないという意味ではない)。

> **nav_surface の値追加 (2026-09-01・市区町村可視化)**: 市区町村ランキングの県内コロプレス
> 地図で自治体をクリックして市区町村ページへ遷移する導線に `municipalities_map`、
> 市区町村テーマ一覧 (`/municipalities/themes/*`) のカードクリックに `municipalities_theme` を
> 追加した。登録済み `nav_surface` / `nav_label` の**値追加**で新しい custom dimension は無い。
> 呼び出し元は `RankingMapChartClient` (市区町村の地図。`areaHrefs` と `navSurface` を渡したとき。2026-10-30 に市区町村専用の地図から置き換え) / `TrackedMunicipalityThemeCard`
> (`apps/web/src/features/municipalities/components/`)。地図・ヒストグラムの hover は
> 計測しない (新 dimension 登録 = owner 工程が要るため。クリック導線で回遊判定は成立する)。
>
> **nav_surface の送信終了 (2026-11-14)**: テーマページの「白書・統計から見る論点」の節を外したので、`theme_evidence` は反映日以降は送られない
> (過去の記録には残る)。同じ日に「空間分析」のカードを分析の名前のリンク 1 行に替え、`geo_analysis_list` で数える (登録済みの値)。
>
> **nav_surface の値追加 (2026-08-24・evidence lens)**: ThemeCatalog の白書・統計論点から
> ranking / theme / tag へ進む内部導線に `theme_evidence` を追加した。登録済みの
> `nav_surface` / `nav_label` を使う値追加で、新しい custom dimension は無い。公式資料への外部リンクは
> `nav_click` に混ぜず、サイト内周遊だけを比較する。
>
> **nav_surface の値変更 (2026-08-22)**: home / category / `/areas` の県選択UIを共通の
> `PrefectureNavigator` へ統合した。home の旧単一入口 `home_area` は送信を終了し、直接選択を
> `home_area_map` / `home_area_list` で送る。category は `category_area_map` /
> `category_area_list` を追加した。`areas_search` / `areas_map` / `areas_list` は変更しない。
>
> **nav_surface の値追加 (2026-07-23)**: ポータル型 home の発見セクションに
> `home_category` / `home_use_case` / `home_area` / `home_blog` を追加した
> (既存 `nav_surface` dimension の**値追加**・新 dimension なし)。home → カテゴリ/テーマ/都道府県/
> ブログのclick内訳を導線別に判定するのに使う。呼び出し元は
> `apps/web/src/features/home-portal/`。検索はHeaderの`trackSearch`
> (GA4標準`search`)を使う。なお `home_area` は 2026-08-22 に上記の map/list 2値へ置換した。

---

## 3. 新しい計装を追加するときの手順

2026-10-08 ページID・回遊統一では既存 `nav_click` の導線名に `ranking_blog` / `area_blog` / `geo_related` を追加した。
共通カードは `data-nav-surface` と不変ページIDの `data-nav-label` を持ち、NavClickTrackerだけが送信する。
`theme_blog` / `blog_sidebar` / `blog_discovery_mobile` は既存値を使う。タグのラベルも表示名から `tag:<id>` へ変更した。
登録済み `nav_surface` / `nav_label` の値変更で、新しいdimensionは増やさない。公開前後のラベル別件数をそのまま比較せず、
ページ種別の回遊はinternal-transitionsで確認する。カード表示回数は追加していないため、nav_clickをカードCTRとは呼ばない。

1. `events.ts` に関数・パラメータを追加（既存の `sendEvent` 経由）。
2. **本ファイル §2 に 1 行追加**し、登録要否と状態 (`⏳要登録`) を記す。
3. 登録が要るなら §1 の手順をオーナー、または明示承認済みallowlist runnerが実施
   → 実登録を確認して `✅登録済 (日付)` に更新。
4. 効果判定 (effect/*) は、そのイベントの内訳が `(not set)` に潰れず取れることを確認してから行う
   （`.claude/rules/evidence-based-judgment.md`）。未登録の間は eventName 総数のみで判定しない。

## 4. 禁止事項

| NG | OK |
|---|---|
| パラメータ名を events.ts と GA4 で不一致にする | 完全一致（半角小文字 `_`） |
| 未登録のまま内訳ベースで effect/* を断定 | 登録・反映を確認してから内訳判定（総数のみなら明記） |
| 登録状況をコメント/handoff に散らす | 本ファイル §2 の台帳に集約 |
| ドメイン詳細（affiliate 等）を本台帳に二重定義 | ドメイン SSOT を参照（§0） |

## 5. 役割分担

| 工程 | 担当 |
|---|---|
| イベント定義 (events.ts) の実装・パラメータ設計 | 各 UI/機能オーナー agent（横断 UX 計装配線 = `site-ux-manager`、ページ内 = `ranking-ui-manager` / `theme-ui-manager`、広告 = `affiliate-manager` ほか） |
| **本台帳 §2 の維持・登録状況の追跡・実登録の確認** | `ga4-analyst`（GA4 計測の所有者） |
| カスタムディメンション登録 | 人間（オーナー）、または`google-admin`の明示承認済みAdmin API（Playwrightは使わない） |
| effect/* 判定 | `improvement-triage`（登録・反映確認を前提に） |

## 関連

- コード SSOT: `apps/web/src/lib/analytics/events.ts`
- 実証判定: `.claude/rules/evidence-based-judgment.md`
- ドメイン別: `.claude/rules/affiliate-ads-standards.md §6`（affiliate）/ `apps/web/src/features/ranking/components/FeaturedRankings/README.md`（home-featured）/ `.claude/rules/buzz-map-standards.md`（cta/buzz-map）
- UI 施策の効果判定: `.claude/todo/backlog.md` `[UI-CONSOLIDATION-RESIDUAL]`
- agent: `.claude/agents/ga4-analyst.md`
