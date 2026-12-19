---
paths:
  - "apps/web/scripts/affiliate-*.ts"
  - "apps/web/src/{features/ads,lib/a8net,lib/google-adsense}/**"
  - ".claude/{scripts/ads,skills/ads,skills/analytics/affiliate-improvement}/**"
  - "data/affiliate/**"
  - ".claude/agents/{affiliate-*,a8-*}.md"
---
# アフィリエイト広告 標準 (SSOT + 意図ハブ + 共通ルール)

広告の台帳 `affiliate.ads` (読み込み口は `AFFILIATE_ADS: AffiliateAd[]`) を SSOT とする、
アフィリエイト広告の **意図軸 (vertical)・利用プログラム・サイズ・配置/priority・計測** の**単一ソース**。
`affiliate-manager` agent / `/register-affiliate-banner` / `/affiliate-improvement` / 人間はこれに従う。

> 背景: (1) マルチカテゴリ案件を categoryKey ごとに 8-9 件複製し 74 エントリ=実質34広告主に膨張、
> (2) theme(20軸)→広告の写像が無く /themes に在庫が出ない、(3) `tourism` 枠に転職・研修広告が混在し
> 旅行ページに旅行広告が出ない、(4) GA4 custom dimension 未登録で枠別 CTR が取れない、という不統一があった。
> **「意図ハブ」設計**でこれを是正する: コンテンツ分類 (category 17 / theme 20 / tag) は SEO/UX 用として
> 統合せず、**広告意図軸 `AffiliateVertical` (10 軸) を単一ハブ**とし、全分類 → vertical の写像を
> 台帳 `affiliate.vertical-map` に集約する。広告は `vertical` を正として持ち、解決は **ページ → vertical → 広告**。
> 完全DBレス: SSOT は `data/` の台帳、配信は R2 (永続 DB を持たない)。

> **方針の変更 (2026-11-03 オーナー・事業戦略 §4.2)**: アフィリエイトは、ページ → vertical の文脈一致で分野ごとの案件を出す方式から、
> **多くの読者に共通し、報酬単価か成約率が高い商品**を本文の中段・下段に出す方式へ切り替える。選び方の式・基準・守ることは、下の
> 「アフィリエイトを再開するときの選び方と守ること」が持つ。下の vertical の解決は切り替えが済むまでの現行の実装で、切り替えの実装と
> 本文の広告の段の試験は backlog `AFFILIATE-COMMON-PRODUCTS-01` (2026-11-12 に打ち切り、カードは `ADSENSE-FORMAT-EXPERIMENT-01` へ統合した)。案件の条件記録・評価指標・同時入れ替えの禁止は変えない。

> **アフィリエイトの停止 (2026-11-12 オーナー決定・事業戦略 §4.2)**: 成約 0 件が続くため、戦略を練り直すまでアフィリエイトを止める。
> 枠は消さず AdSense のレスポンシブへ替えた (11-12 に全ページの PR の枠を替え終えた。分野・調査・タグ・比較・一覧・市区町村のハブ・ブログ一覧の右レール・
> 記事に手で置いた `<affiliate-text>` も含む。記録は backlog `ADSENSE-FORMAT-EXPERIMENT-01`)。今はどのページにも PR は出ない。
> 解決の関数・部品・案件の台帳は戦略を練り直すときのために残している。下の記述は止める前の配置である。

> **広告の段 (2026-11-03 オーナー決定)**: テーマ・ランキング・ブログの本文の広告は、広告の段
> (`AdRow`・`features/ads/components/slots/AdRow.tsx`) に置く。段の中身は `composeAdRows` が上の段から割り当て、AdSense は段ごとに別の
> ユニットを使う。PR と並べる段は、本文の幅に原寸 300px のまま入る数だけ左から出す作り (608px 未満 1 枠・608px 以上 2 枠・916px 以上 3 枠) で、
> PR を止めている今は使っていない。今の段の形と置き方は、すぐ下の「AdSense の配置の規則」が正本。
> 下の §4・§12 にある本文のバナー・テキストの自動挿入の記述は、この日より前の配置である。

## AdSense の配置の規則 (自動広告の設定と手置きの枠)

方針 (自動広告を続ける・モバイルにも本文に 1 枠以上・数に上限を置かず広告密度 30% で判断・PR は出さない・ユニット別に比べて外す) は
事業戦略 §4.1 が正本で、ここには写さない。この節はその方針を実装に落とすときの設定・大きさ・置き方を持つ
(2026-12-04 に事業戦略 §4.1 から移した)。

**自動広告のサイト設定**: 管理画面で観測した設定・終了結果・次の単独テストの正本は `data/adsense/experiments.json`。管理画面の「戦略・収益化 → 収益」で確認する。
開始直前に関連カードの末尾のオーナー決定、他の観測期間、対象サイト、実施中一覧、元設定との差分を照合する。日程・順番に矛盾があれば開始しない。
予約と実施中を区別し、実施中の表示・IDを確認してから記録する。優位パターンの自動適用は当該テストでオフ。途中終了の欠測を0円にしない。
広告インテントは管理画面でオンでも body の `google-anno-skip` が全ページで拒否する (契約テスト
`ad-intents-opt-out-contract.test.ts`)。自動広告が出典の文言をリンクへ書き換えたことがあるので `google-anno-skip` は外さず、
出典の書き換えは `tests/smoke/third-party-dom-injection.spec.ts` がデプロイ後と毎週土曜に本番で検査する。

**手置きの枠の大きさと置き方**:

- 本文の広告の段は、AdSense のレスポンシブ 1 つを本文の幅いっぱい (上限 580px) に出す。300×250 を横に並べた段は、本文の中で
  島のように浮いて見え、高さもそろわないため使わない。それ以外の AdSense は 300×250 で、例外は台帳の `adsense-body-responsive` の枠だけ。
- 同じユニットを 1 ページで重ねない。
- 右レールの AdSense は、右レールが本文の横にあるときだけ出す。本文の下に回るとページの最後に積まれて見られない
  (W43 に右レールの 5 ユニットは表示の約 40%・収益の約 16%、1,000 表示あたり ¥6〜10。本文は ¥29〜45)。
  右レールの最後の 1 枠は 300×600 をヘッダーの下に追従させ (PC だけ)、追従する枠は `RailAdSlot` の `sticky` で 1 ページ 1 つだけ置く。高さ 672px 未満の画面ではヘッダー 56px・広告 600px・上下余白 16px が一緒に収まらないため、追従を解除して通常のスクロールで全体を読めるようにする。
- 一覧が 1 列のとき (スマホ) は、カードの途中にインフィード広告を入れる。長い本文 (市区町村のデータブックの章の切れ目など) には
  記事内広告を使う (本文の記事内広告は W44 で 1,000 表示あたり ¥29〜38 と、表示広告や Multiplex より高かった)。
- ブログの記事に手で置いた広告 (`<ad-slot>`・`<affiliate-banner>`) は描かず、その記事にも本文の段を入れる。
- ユニットを替えずに配置を変えたときは、ユニット別に前後を比べる。
- 幅の上限と予約の高さ 280px は仮の値で、本番で大きさを測って直す。

置き場所と段の中身の正本は `data/affiliate/ledger/placements.json`、全ページ × 3 幅の撮影は管理画面 `/ads/layout`、どの画面幅で出すかは
`apps/web/src/features/ads/constants/manual-ad-policy.ts`。

## アフィリエイトを再開するときの選び方と守ること

方針 (今は止めている・再開するときは多くの読者に共通し報酬単価か成約率が高い商品を選ぶ・「共通」の 2 条件・同じ枠の AdSense を下回る見込みの
案件は入れない・重い行動の案件と不安を煽る案件は出さない) は事業戦略 §4.2 が正本で、ここには写さない。この節はその方針を実行するときの
式・基準の値・記録・指標を持つ (2026-12-04 に事業戦略 §4.2 から移した)。

**止めたときの枠の扱い**: 止める前に残っていた枠は、
モバイルの先頭の枠は AdSense のまま、検索ページと AI Agent Camp の枠には PR を出さない、ランキング面の枠を続けるかは
AdSense の形式の比較（`ADSENSE-FORMAT-EXPERIMENT-01`）で見る、と閉じた。

**分野ごとに分けない理由の実測**: 分野ごとに案件を分けると表示が細かく割れ、
成果の判定に届かない（2026-10-04〜10-31 の 4 週で 16,594 表示・21 クリック・0.13% が 12 の分野に割れた。`data/affiliate/ga4-affiliate-history.csv`）。

**選び方**: 候補は「1,000 表示あたりの見込み収益 = クリック率 × 成約率 × 確定率 × 報酬単価 × 1,000」で並べ、報酬単価だけ・クリック率だけで選ばない。
比べる基準は**同じ枠に AdSense を置いたときの 1,000 表示あたりの収益**（本文中の枠で ¥43。週次の `data/adsense/history-units.csv` で更新する）で、
基準を下回る見込みの案件はその枠に入れない。例: 報酬 ¥5,000 の案件がクリック率 0.13% で本文中の AdSense に並ぶには、
クリックの約 0.7% が成約する必要がある。成約率・確定率は ASP の公表値か過去の実績を確認日付きで記録し、不明なら「未確認」として試験で測る。
共通の案件は本文の中段・下段の広告の段に置き、ページの分野で出し分けない。文脈に合う案件（ふるさと納税・地域の住まいなど）は、
その文脈のページで共通の案件を上回ると実測できた場合だけ残す。

**守ること**:

- 評価の主指標は**確定収益 / 1,000 viewable impression**、補助指標は CTR・CVR・確定率・`affiliate_impression / pageview`。
  クリックだけで効果を主張しない。ASP の成果を広告単位へ結べない場合は 0 円ではなく判定不能として扱う。
- 「無料」という表示だけで低負担と判定しない。個人情報・電話連絡・面談・支払いの有無を含む成果条件を ASP の確認日付き情報から記録する。
  不安を煽る文言・誤解を招く訴求の案件は単価が高くても使わない。
- 金融は無料の口座開設までにし、保険の見積もり・相談など「重い行動で読者が当事者でない」案件は単価が高くても出さない。
- 複数案件の同時入れ替えは効果を分離できないので行わない。比べるときは 1 つの枠で期間を区切って入れ替える。
- 公開pilotは事前に必要な表示・クリック数と最大期間を計算してから始める。CTRが高くても確定収益が成熟するまでは勝者としない。

## 0. 意図軸 (10 vertical) — 広告解決の実軸

`AffiliateVertical` (型と解決の関数は `apps/web/src/features/ads/constants/affiliate-category.ts`。値の列挙は台帳 `affiliate.vertical-map` の Schema にもあり、テストが一致を固定する):

`labor` / `housing` / `population` / `economy` / `health` / `energy` / `travel` / `furusato` / `education` / `mobility`

全コンテンツ分類はこの 10 軸へ写像する (ハブは台帳 `affiliate.vertical-map` の対応表。主なものは次の 3 つ):

| 写像 | 定義 | 用途 |
|---|---|---|
| `CATEGORY_AFFILIATE_MAP` | e-Stat 17 categoryKey → vertical | ranking / category ページ |
| `THEME_AFFILIATE_MAP` | theme 20 スラッグ → vertical | テーマページ (`/themes/*`) |
| `TAG_AFFILIATE_MAP` | blog tagKey (英/日) → vertical | blog 記事サイドバー / ネイティブ |

- 写像の変更は **台帳 `affiliate.vertical-map` だけ**で行う (skill/agent は参照のみ)。vertical の追加は型 `AffiliateVertical`・`AFFILIATE_VERTICALS` と台帳の Schema の enum をそろえる。
- `AffiliateCategory` は `AffiliateVertical` の `@deprecated` 型 alias (段階移行の互換)。

## 1. SSOT とデータフロー

```
台帳 affiliate.ads (SSOT・広告は vertical を持つ) → 読み込み口 AFFILIATE_ADS (案件の判断を結合)
  → export-affiliate-ads-snapshot.ts (vertical∈10軸 を検証) → R2 app/affiliate-ads/all.json
  → resolve-affiliate-ad.ts (配信時に ページ→vertical→広告 で解決・priority 降順)
  → apps/web/src/features/ads/ コンポーネントが描画
```

- 解決は `adVertical(ad) = ad.vertical ?? CATEGORY_AFFILIATE_MAP[ad.categoryKey]`。移行期は categoryKey フォールバック、Step B で `vertical` 必須化。
- **反映 (公開) は develop への push で `publish-affiliate-ads.yml` が自動発火** (workflow_dispatch ではない)。ローカルからの R2 push は不可。
- **手編集 JSON を SSOT にしない。** 必ず git TS を編集 → CI が R2 を生成。

**配信の安全ゲート**: `affiliate-delivery-policy.ts` の停止案件・active期間・対象keyを
配信repositoryと配置マップで共有する。停止案件は古いsnapshotの `isActive:true` でも除外する。
人口・医療という統計分類だけでは婚活・ジム等の申込意図とみなさず、明示の対象keyがない広告は掲載しない。
同一案件・同一クリック先は候補数の上限適用前に重複を除き、本文とレールも重ねない。
固定の転職枠もlabor文脈のrankingに限り、IT案件の対象keyを迂回しない。
カテゴリ一覧は `CATEGORY_PAGE_AFFILIATE_POLICY` の17軸を正とし、nullを在庫不足とみなさない。

## 2. vertical → 送客ページの対応 (設計指針)

**本表は「その意図軸をどのページに当てるか」の設計指針であって、提携状況の台帳ではない。**

| vertical | 商材の性格 | 主な送客ページ |
|---|---|---|
| `travel` (旅行・宿泊) | OTA・宿泊予約・現地体験 | `/ranking/travel-participation-rate-overnight` (note #1 ファネル)・観光系 ranking・`/themes/tourism` |
| `labor` (転職・年収) | 転職エージェント・求人・フリーランス案件 | 年収・所得・職業別 ranking・`/themes/{labor-wages,occupation-salary}` |
| `housing` (住宅・引越し) | 不動産・リフォーム・引越し・住宅ローン | `/areas`・住宅・地価・建設 ranking・`/themes/living-housing` |
| `economy` (投資・保険・家計) | FP 相談・証券・保険・家計見直し | 県民所得・貯蓄率・物価 ranking・`/themes/{consumer-prices,real-income}` |
| `health` (健康・医療) | フィットネス・健康食品・ボディケア | 行動意図を確認した対象rankingに限定。一般の医療・高齢化テーマへ自動展開しない |
| `energy` (通信・エネルギー) | 回線・格安 SIM・電力ガス・蓄電池 | エネルギー・通信 ranking |
| `population` (人口・子育て) | 子育て・育児用品等 | 行動意図を確認した対象rankingに限定。人口分類だけで婚活広告へ誘導しない |
| `furusato` (ふるさと納税) | 返礼品ポータル | `/areas`・財政・地域 ranking・`/themes/local-finance` |
| `education` (通信教育・資格) | 資格講座・プログラミング/AI スクール・語学 | 教育 ranking・`/themes/education-culture` |
| `mobility` (自動車・交通) | 自動車保険・車査定・交通 | 交通事故・交通安全 ranking・`/themes/{roads,railway,ports,safety}` |

### 案件選定の二層契約（報酬単価だけで決めない）

`vertical` は「何に関心があるか」を表すが、「読者が今どこまで行動する準備があるか」は表さない。
案件選定では vertical に加えて、ASP が示す成果条件を次の二層へ分類する。

| レーン | 行動の例 | 配置条件 |
|---|---|---|
| `discovery` | フォーム不要の閲覧・ダウンロード、アプリ導入、無料登録・無料体験 | 比較中でも実行でき、文脈一致する一導線だけ。theme / category / 一覧へ枠を追加しない |
| `decision` | 資料請求、見積もり、相談予約・面談、購入・契約 | `targetRankingKeys` または直接配置で対象ページを限定できること |

行動負担は次の5段階で記録する。これは単価帯ではなく、成果条件を満たすために読者が渡す情報・時間・金銭の段階である。

| tier | 成果条件の目安 |
|---|---|
| `F0` | クリックまたは外部ページ閲覧だけ |
| `F1` | 個人情報なしのダウンロード・診断完了 |
| `F2` | アプリ導入、無料登録・無料体験（基本情報まで） |
| `F3` | 資料請求・見積もり・予約（連絡先提供または営業連絡あり） |
| `F4` | 面談完了・購入・契約・支払い |

- 「無料」という語だけで `F0`〜`F2` にしない。電話、面談、審査、支払いがあれば実態に合わせて上げる。
- 成果条件、確認元、確認日が無い案件は `unknown` とし、`discovery` へ自動採用しない。
- 生の報酬額は採否の単独根拠にしない。確定EPC、確定率、文脈一致、行動負担を併記する。
- `discovery` と `decision` を同じ重み付き点数へ潰さない。別キューとして比較し、各レーンの実測で判断する。
- 主指標は `confirmedRevenueYen / viewableImpressions * 1000`。ASP成果を広告・実験へ結べない場合は
  `unknown` とし、0円や負けへ変換しない。
- 勝者の自動公開、priority 自動変更、新規提携申請は行わない。候補提示までを機械化し、人間承認を残す。

実装上の正典は次のように分離する。

| 責務 | 正典 |
|---|---|
| authored成果条件・lane・friction | 台帳 `affiliate.offer-profiles`（affiliate-manager排他writer） |
| creative / placement | 台帳 `affiliate.ads`（`programRef`でprofile参照） |
| 変動するGA4・ASP成果・候補 | `data/affiliate/affiliate-portfolio-latest.json`（派生・手編集禁止） |
| pilot開始可否・必要母数・verdict | `data/affiliate/affiliate-pilot-readiness-latest.json`（派生・勝者を持たない） |

active広告の新規登録は、参照先profileが存在し、未分類/blocked/pausedでなく、verticalが許可済みの場合だけ通す。
案件名から行動負担を推測してprofile/stateを書き換えない。公開pilotはmeasurement・outcome・profile・実現可能性・
既存実験なし・ownerの案件/ページ/push承認をすべて満たした1件だけとする。

### 提携状況の真実源

**どの案件をどの ASP で提携済み / 申請中かの真実源は state ファイルであって、本表ではない。**

| ASP | 真実源 | 更新手段 |
|---|---|---|
| もしも / afb | `data/affiliate/affiliate-catalog.json` | `affiliate-status.mjs --write` (実機照合) |
| A8 | `data/affiliate/a8-catalog.json` | `a8-browser.ts check-approval` / `import-partnered` |

以前は本表の「提携」列 (✅ / 一部✅ / 要提携) を真実源としていたが、実機照合で更新される
state と二重 SSOT になり、**表側が実態から乖離した** (2026-08-04 の照合で承認 37 件が判明した
時点で、表は travel/furusato/housing を「要提携」のままにしていた)。人が手で維持する表は
実機照合の頻度に追いつけないため、ステータスは state に一本化し表は設計指針に縮退させた。

- `/register-affiliate-banner status` は上記 2 つの state を読む (本表は読まない)。
- **在庫数・ゼロ/手薄軸も本表に書かない** (変動値)。`data/affiliate/inventory-latest.json` の
  `coverage.gapVerticals` / `thinVerticals` (または集約 `affiliate-operations-latest.json`) から読む。
- 本表に書くのは**変わりにくいもの**だけ (軸の意味・送客先ページ)。個別プログラム名は
  入れ替わるため書かない。

## 3. フォーマット & サイズ規約 (canonical 4 種・lint enforced)

新規登録は下記 **4 種のみ**。lint (`audit-affiliate-inventory.ts --check-size`・pre-commit) が canonical/legacy 以外を弾く。

| フォーマット | サイズ | 用途 | 主な locationCode |
|---|---|---|---|
| レクタングル (主) | **300×250** | 既定。blog 本文下 / ranking / sidebar | `blog-bottom` / `sidebar-sticky` |
| スクエア | **250×250** | 正方形クリエイティブ (じゃらん等) | `blog-bottom` |
| モバイル横長 | **320×100** | モバイル枠 (今は受け入れる枠が無い。PR を止めているため。台帳 `placements.json` の sizes は `undecided`) | `blog-bottom` |
| テキスト | (サイズなし) | sidebar テキストリンク + **ブログ本文インライン** | `sidebar-bottom` |

> **★banner と text の解決は非対称** (再発防止のため明記): banner 解決 (`readActiveBannersByVerticalsFromR2`) は
> **locationCode を見ない** — vertical + adType + targetRankingKeys だけで絞り priority 降順。
> 一方 **text 解決は locationCode で絞る** (`sidebar-bottom` / `footer`)。
> したがって **text を `blog-bottom` に置くと banner 経路にも text 経路にも乗らず永久に表示されない**
> (2026-07-28 に 2 件が実際にそうなっていた)。`buildAdDraft` が adType で振り分ける。
> 本文インラインも locationCode は `sidebar-bottom` を再利用する — 新しい値を作ると在庫が
> 本文用とサイドバー用に分断され、どちらも埋まらなくなるため。区別は GA4 の `link_position` で行う。

> **★縦長 (height > width) は native / 本文の横並び枠に出さない (2026-08-06)**: banner 解決が
> locationCode を見ない結果、`sidebar-sticky` 登録のスカイスクレイパー (120×600) が本文の
> 当時の `NativeAffiliateRow` (4:3 枠) に流入し極細の縦帯に潰れていた。描画側が
> `isLandscapeBanner` (`resolve-affiliate-ad.ts`) で除外する (repository は blog レール等と共有
> するため触らない)。**縦長を出す枠は無い** (唯一の受け皿だったホームの `SidebarStickyBannerAd` は
> 2026-10-30 に外した。右レールで広告同士が続くのを無くすため。`sidebar-sticky` 登録の縦長は出ない)。native の呼び出し元は除外分を
> 見込んで解決 limit を 8 にする (native 4 + 末尾 300×250 1 を横長だけで埋める余裕)。
> **画像バナー枠の可視要素はリンク付きバナー画像と、その上の小さな PR 表記 (`PrLabel`) だけ** —
> `NativeAffiliateRow`、`SidebarPromoBanner`、`AffiliateAdSlot` の banner 分岐、本文中の `BannerAd` に
> 見出し、商品・サービス名、「もっと見る」導線、Surface/Card 装飾、固定アスペクト枠を追加しない。
> ASP 提供バナーの縦横比を保ってそのまま表示する (2026-08-14 に native 全 7 ページ、
> 2026-08-16 に固定/文脈バナーへ適用)。PR 表記は 2026-08-14 に一度外したが、画像だけでは
> 記事の図と見分けにくく、景品表示法のステマ告示 (2023-10-01 施行) の観点からも
> **2026-10-08 のオーナー判断で戻した**。PR 表記は `BannerAd` と `NativeAffiliateRow` が持ち、
> 呼び出し側で重ねない (契約テスト `native-affiliate-row.test.ts`)。表示前後で CTR の比較窓を分けること。
> **2026-10-30 (オーナー決定 案 A)**: 本文の広告は全て「本文の広告のセル」(`AdCell`: 左上に小さな「広告」か「PR」・中身は中央・
> 枠の線は本文の線の格子が描く) にする。`NativeAffiliateRow` の PR 表記はバナーごとではなく列に 1 つ (セルの左上)、
> バナーは原寸 300px の列を中央にまとめる。本文の AdSense (記事内・関連コンテンツ型) も同じセルに入れ、箱は台帳の
> `maxWidth` (本番で測った 780px) を上限に中央へ置く。
> **2026-10-31 (オーナー判断「広告や PR というカードで囲む必要はない」)**: 右レールの AdSense (`RailAdSlot`・`AffiliateAdSlot` の AdSense の代わり) もカードをやめて同じセルにし、テキスト広告の色の箱、楽天・ふるさと納税のカードの外枠も外した。景品表示法の表記 (「広告」「PR」) は残す。
> **2026-11-25 (オーナー決定)**: AdSense のセルは「広告」の文字を出さない (右レール・本文・ページ末尾・広告の段・一覧のインフィード。`AdCell` は `label="PR"` のときだけ文字を描き、`AdSenseAd` の `showLabel` の既定は false)。根拠: Google の規約は表記を義務づけず、付けるなら「広告」か「スポンサーリンク」だけと定める (support.google.com/adsense/answer/1346295・2026-11-25 確認)。アフィリエイトの「PR」は景品表示法のステマ告示の表示なので必ず残す (契約テスト `ad-cell-label.test.tsx`)。右レールは余白を空けず線で区切るので、右レールの AdSense は四辺 8px の余白のセル (`RAIL_AD_CELL_CLASS`: 300×250 → 316×266) に置き、追従する 300×600 はヘッダーの線の直下 (`top-14`) で止める。枠の数・順序は変えていない。本番で一覧のインフィードに Google 側の広告の印が出ているかは反映後に確かめ、無ければインフィードだけ表記を戻す。

**legacy 一点物** (grandfathering・新規禁止・段階移行): `160×600` / `120×600` / `165×120` / `320×250` / `336×280` / `300×300`
→ 再取得時に 300×250 か text へ寄せる。`KNOWN_LEGACY_SIZES` (audit script) で許容中。**新規はこれらも不可** (canonical のみ)。

- **サイズがコードに明記されない ASP** (ValueCommerce の gifbanner / 楽天の pict) は `inspect-banner.mjs` で
  **画像を fetch して実測**する (2x 高解像度素材は表示サイズ=実寸/2)。A8 は `<img width/height>` で明記される。
- **ピクセル有無はASP名で推測せず発行原稿で確認する。** もしもにも独立1pxピクセルがある
  （2026-09-08に1863/55で実測）。クリックURLとピクセルの `a_id/p_id/pc_id/pl_id` 一致を保ち、
  原稿の `referrerpolicy` / `attributionsrc` / `rel` も登録時に確認する。元コードに無い場合だけ
  `trackingPixelUrl: null`。afbのleadも同様に落とさない。

## 4. 配置 & priority 規約

> **現状 (2026-11-14)**: 下の表の解決は、どのページでも動いていない。解決の入口 `features/ads/server.ts` を読むページは 0 件
> (`apps/web/src/app` と `components` を git grep で確認)。ranking・blog・survey などのページは意図軸のアフィリエイトを解決しない。
> 表は戦略を練り直すときのための、止める前の配置の記録である。

### 解決 (`resolve-affiliate-ad.ts`)

| ページ種別 | 解決キー |
|---|---|
| ranking | **出典調査 → タグ → categoryKey** (`resolveContentVertical`。2026-09-03) → vertical の banner (priority 上位) → text → AdSense fallback。native 枠とサイドバー (`AffiliateAdSlot vertical=`) は同じ解決結果を使う。**家計調査系 (SURVEY_AFFILIATE_MAP kakei-chousa) の本文中段 native は `RankingPageRakutenNativeSection` に置換** — モバイル(lg未満)=商品軸 `RakutenItemsCard position="rakuten-native"`（品目なしは地域軸で代替）、デスクトップ=地域軸 `FurusatoNozeiCard position="furusato-native"`（1位県、見出し「1位 ◯◯県の人気返礼品」）。右レールの商品カードは `hidden lg:block` でデスクトップ限定。**上段 in-content の A8 も家計調査系では描画しない** (本文の A8 はゼロ)。右レール除外 (`usedAffiliateAds`) は据え置き = 描画しなかった A8 をレールへ流さない (2026-09-16) |
| category | `categoryKey` → vertical |
| blog | **記事明示policy → 出典調査 → 記事 `tags`** (`resolveContentVertical`) → vertical の banner/text。明示 `null` は広告なし。**出典調査だけで furusato になり、タイトルが単一県の食卓・食文化・特産品・返礼品でない記事は A8 の banner/text を出さない** (`resolveBlogBannerInput`・下記)。**テキストリンクは本文だけに自動挿入** (`<affiliate-text>`・h2 の 2/4/6 番目直前 + 末尾 = 最大 4 本)。右レールは画像バナーのみ |
| survey | `SURVEY_AFFILIATE_MAP[surveyKey]` → 無ければ所属ランキングの categoryKey 最頻値 |
| theme | `relatedArticleTagKeys` → vertical、空なら `THEME_AFFILIATE_MAP[themeKey]` → vertical (フォールバック) |
| area | `locationCode="area-sidebar"` の banner。AdSense停止中の県本文枠は地域意図として `furusato` vertical |

- **desktop の右レールに置く PR は画像バナー (`BannerAd`) のみ**。独自テキスト promo card、`FurusatoNozeiCard`、
  `AffiliateTextAdList` は右レールへ置かない。banner 在庫が無い場合は AdSense へフォールバックし、テキスト広告は
  本文 inline / footer に限定する。**これは PR を止める前の向き** (2026-11-12 に右レールの PR の枠を AdSense の専用ユニットへ替えた。
  今の右レールは AdSense だけで、PR は出ない。台帳 `data/affiliate/ledger/placements.json` の `adsense-rail-rect`・`adsense-rail-sticky` が正本)。

### 意図が決まらないページの受け皿 (汎用で高単価の案件・2026-10-31 オーナー決定)

オーナー判断「すべてのページに意図に合う広告を出す」「汎用で高単価・利益率の高い商品を展開」により、
意図軸が決まらないページ (写像が `null`・未写像・在庫ゼロ) は**広告なしにせず**、読者を選ばない高単価の案件を出す。
意図軸が決まるページは従来どおり意図軸の広告が先で、受け皿は最後にだけ使う。別の意図軸を推測して当てることはしない。

- 一覧は `constants/generic-affiliate.ts` の `GENERIC_HIGH_VALUE_PROGRAM_REFS` (並び順 = 表示順)。在庫の対象ランキング指定の無い横長バナーを、
  A8 の EPC × 確定率 (A8 全体の実績・stats47 単独ではない) の順に並べ、特定の職種・業種・資産に限る案件と、出さないと決めた分野
  (保険・FP 相談。2026-10-27 オーナー判断、2026-11-15 に 19 広告を配信停止) を除いた。在庫から消えると受け皿が空になるので、`generic-affiliate-contract.test.ts` が照合する。
- 入口は `resolveGenericAffiliateBanners` / `resolveGenericAffiliateTextAds`。内容から解決する関数 (`*ForContent`・タグ・カテゴリ・意図軸指定) は、
  意図「無し」でも在庫ゼロでもここへ落ちる。A/B 実験の広告は意図軸があるページだけに出す。
- 下の「値 `null` は広告を出さない」は、この日から「意図軸の広告を出さず、汎用の案件を出す」と読む。

### 出典調査による上書き (`SURVEY_AFFILIATE_MAP`・2026-09-03)

17 軸のカテゴリは「納豆消費量」と「県民所得」を同じ economy に落とす。実測 (GSC 2026-W35) では
**ランキング流入の 38% (28,867 imp/週) が家計調査の食品品目**で、そこに FP 相談・ファクタリング・NISA が
出ていた。出典調査 (`survey-linkage-standards.md` の surveyIds 焼き込み) はカテゴリより細かい主題を持つので、
台帳 `affiliate.vertical-map` の `survey` (`SURVEY_AFFILIATE_MAP`) を **最上位の写像**にし、全ページ共通の解決順を
`resolveContentVertical` に一本化した:

```
記事明示policy (blogのみ) → 出典調査 (SURVEY_AFFILIATE_MAP) → タグ (TAG_AFFILIATE_MAP) → カテゴリ (CATEGORY_AFFILIATE_MAP) → 無し
```

- 値 `null` は「主題はあるが合う商材が無い」。意図軸の広告を**出さず**ハウス枠・AdSense だけにする
  (身長・気候・犯罪・廃棄物など。意図の合わない広告を上位に置くより空の方が無害 = §5)。
- 追加は「カテゴリ写像より明らかに良い/悪い」と流入実測で言える調査だけ。推測で全調査を埋めない。
- ranking (native + サイドバー) / blog (本文・末尾・右レール・テキスト) / survey が同じ関数を通る。
  theme / area / home はページ種別が主題を決めるため従来どおり。
- 契約テスト: `affiliate-category-map-contract.test.ts` (解決順・null の伝播・調査 id の実在)。

### ブログ記事単位の関連性 policy と全量監査

- 調査はデータの出典であり、必ずしも読者の購買意図ではない。例: 家計調査由来のゴルフ支出記事を
  `furusato` と断定しない。
- 例外は `blog-affiliate-policy.ts` に理由付きで明示する。値 `null` は「広告を出さない」という確定判断であり、
  別 vertical への推測フォールバックを禁止する。通常記事は従来の自動解決を維持する。
- `audit-affiliate-relevance.ts --check` は policy の slug・vertical・理由をPRで検証する。
  `--live` は公開全記事の survey/tag 競合、surveyだけで決まる記事、複数verticalタグを
  `data/affiliate/relevance-latest.json` へ出し、週次CIで更新する。
- 監査結果はレビュー候補であり、自動修正しない。`affiliate-manager` が記事意図を確認し、必要な記事だけ
  明示policyへ追加する。広告の有無や vertical をモデルの推測で一括変更しない。
- **出典調査だけで決まる furusato の決定的規則 (2026-09-24 オーナー判断)**: 家計調査の品目記事 (ビール・エアコン・
  「身長が高い県ほどせんべい」等) にふるさと納税ポータルが出ていた。出典調査だけで furusato になる記事のうち、
  タイトルが単一県の食卓・食文化・特産品・返礼品 (`isRegionalFoodCultureTitle`)
  でないものは **A8 の banner/text を出さない** (`resolveBlogBannerInput`)。タグへ落とすと economy (FP 相談・NISA) に
  なりさらに合わないので空にする (§5)。楽天カードの判定は変えず、品目記事の商品カードは残す。
  実測: 出典調査だけで furusato の 222 本 → 抑止 180 本 / 維持 42 本。成果はふるさと本舗 729 表示・2 クリック、
  au PAY ふるさと納税 255 表示・1 クリック (4 週)。これはタイトルに対する決定的規則で、モデルの推測による一括変更ではない。
  `--live` がページと同じ関数で全記事を再計算し、抑止すべき記事にバナーが残れば exit 1 にする (週次 CI)。

### priority 規約

- **ページ意図に合致するプログラムを上位**にする。例: 旅行ランキング → じゃらん `priority: 100` (travel 最上位)。
- 意図不一致の汎用広告 (研修 / 汎用キャリア等) を**意図特化ページの上位に置かない**。
- **1 案件 = 1 エントリ** (vertical + placement)。同一プログラムを categoryKey ごとに複製しない (旧方式の廃止)。
  複数 placement (blog-bottom + area-sidebar 等) が要る場合のみ placement 別に分ける。

## 5. 禁止事項

| NG | OK |
|---|---|
| 台帳 `affiliate.ads` 以外 (R2 JSON 等) を手編集して真実源化 | 台帳を編集 → CI が R2 生成 |
| 同一プログラムを categoryKey ごとに 8-9 件複製 | vertical を 1 つ持たせ 1 エントリ (ページ→vertical で解決) |
| canonical 4 種以外のサイズで新規登録 | 300×250 / 250×250 / 320×100 / text |
| 意図不一致の汎用広告を特化ページ上位に置く | ページ意図適合プログラムを上位 priority |
| `vertical` を 10 軸外の値にする | `AffiliateVertical` の 10 軸から選ぶ (export validation が弾く) |

## 6. GA4 計測 (custom dimension 登録・ユーザー操作が必要)

イベントは実装済 (`affiliate_impression` / `affiliate_click`。impression は 2026-07-28 に `ad_impression`
から改名 — AdSense 自動生成イベントとの衝突解消。正典 `analytics-event-standards.md`)。
だが **GA4 管理画面で custom dimension を登録しないと
枠別・意図軸別の内訳が取れず eventName 総数に落ちる** (P1-AFF-01 ゲート)。以下を **ユーザーが GA4 で登録**する:

**登録手順**: GA4 管理画面 → 管理 → データの表示 → **カスタム定義** → カスタムディメンションを作成。
下表の各行を「スコープ=イベント」で作成する (反映に 24-48h)。

| ディメンション名 | イベントパラメータ | 用途 |
|---|---|---|
| Affiliate Vertical | `affiliate_vertical` | ★canonical 意図軸 (10 軸)。枠がどの意図で効くか |
| Affiliate Category | `affiliate_category` | 後方互換 (旧 8 軸時代の時系列連続性) |
| Link Position | `link_position` | 配置別 (sidebar / blog-bottom 等) |
| Experiment ID | `experiment_id` | A/B (AFF-05) |
| Variant ID | `variant_id` | A/B クリエイティブ別 |
| Creative Size | `creative_size` | サイズ別 CTR |

**ゲート解除条件**: 登録 48h 後に `node .claude/scripts/ads/fetch-affiliate-ga4.cjs` を実行し、
`affiliate_vertical` 内訳 (行が vertical 別に分かれる) が取れること。取れたら effect 判定を意図軸ベースで行える。
それまで `/affiliate-improvement` の効果判定は総数ベースと明記する (`.claude/rules/evidence-based-judgment.md`)。

### 6.1 `affiliate_vertical` は広告自身の vertical を送る

**描画コンポーネントがページ文脈の値 (`affiliateCategory` prop) を計測値として送らないこと。**
広告の意図軸は解決層 (`resolve-affiliate-ad.ts` の `toBanner` / `toTextAd`) が確定させ、
`ResolvedAffiliateBanner.vertical` / `ResolvedAffiliateAd.vertical` に載せる。描画側はそれを渡す。

2026-08-10〜09-06 の 28 日実測で、impression 26,674 のうち **約 29% が `other`、約 31% が `economy`**
として記録されていた。在庫の偏りではなく、次の 3 つの計測欠陥が同時に起きていた。

| 欠陥 | 影響 |
|---|---|
| `AffiliateTextAdList` がページ文脈 prop を渡し広告の vertical を捨てていた | text 広告の意図軸が全て失われる |
| blog 本文の手動バナーが `category` を渡さず `BannerAd` の既定 `"other"` が流れた | `article-inline` の 1,395 impression が `other` |
| `RakutenItemsCard` が `category="economy"` を固定していた | 意図軸 economy の分母が汚れ CTR を評価できない |

この状態では vertical 別 CTR が信用できず、配置の意思決定ができない。規約は 3 つ。

1. **広告自身の vertical を先に置く** — `category={ad.vertical ?? affiliateCategory ?? "other"}`。
   ページ文脈値は fallback にのみ使い、変数名も `pageVertical` のように区別する。
2. **10 軸の値を直書きしない** — 枠が単一 vertical 専用 (ふるさと納税カード・labor 固定プロモ) の場合だけ
   許し、契約テストの allowlist に理由付きで登録する。
3. **10 軸に属さない導線は 10 軸のラベルを使わない** — 楽天商品カードは `rakuten-items` のように
   専用ラベルを持たせ、意図軸の分母と混ぜない。

機械強制: `apps/web/src/features/ads/__tests__/affiliate-vertical-label-contract.test.ts`
(components 全件を静的走査し、上記 1・2 に反する形で落ちる。allowlist の実在も検査する)。

**時系列の断絶**: この是正の本番反映日を境に、`affiliate_vertical` 別の集計は連続しない
(`other` と `economy` が正しい軸へ再配分されるため)。面別 (`link_position`) と全体 CTR は
分母が変わらないので連続する。vertical 別の判断は是正後 28 日を新しいベースラインとして取り直す。

## 7. 登録フロー (`/register-affiliate-banner` — 対話式ループ)

`affiliate-manager` がユーザーと 1 件ずつ対話しながら在庫を増やす。mode: `propose`(既定) / `register` / `direct` / `status`。

- **`propose`**: **週次の配置マップを読む** (§12。`node .claude/scripts/ads/fetch-placement-map.mjs` で取得した `.local/affiliate-placement-map/placement-map-latest.json`)。目視で JOIN しない。
  `unmapped.byReason` (広告が出ていない imp) → `gaps[].kinds` (在庫欠落) → `reverseCandidates` の順に見て、
  「在庫ゼロ/手薄 × 高トラフィック」の vertical を特定 → §2 表と照合し **次に提携すべき 1 プログラム**を根拠
  (想定 imp 機会・単価帯・送客ページ) つきで提示 → ユーザーが ASP (A8 等) で提携申請。**1 回 1 件**。
- **`register`**: ユーザーが承認済みプログラムの HTML コードを貼付 → ASP 別に href/imageUrl/pixel/size 抽出
  (A8=pixel あり / **ValueCommerce・楽天アフィリエイトは別ピクセル無し → `trackingPixelUrl: null`**、サイズもコードに出ない)
  → **`inspect-banner.mjs` で画像を fetch しサイズ実測 + canonical 判定 + Read で広告主目視判別**
  (canonical 以外は登録拒否・正サイズ素材の再取得を案内) → **vertical 判定** (§2 表 + ユーザー確認)
  → `AFFILIATE_ADS[]` に **1 エントリ**追記 (categoryKey 複製しない) → tsc + audit + export dry-run
  → commit 準備 (push はユーザー判断・develop push で R2 反映) → 次の `propose` へループ。
- **`direct`**: 直接属性方式 (記事本文へのピンポイント配置) の台帳登録。**配置と台帳
  (台帳 `affiliate.direct-placements`) の追記は必ずセット** — 台帳に無い本文タグは
  `/audit-affiliate-compliance` が「台帳未登録タグ」として弾く。PR 表記 (景表法 2023-10): blog は
  記事冒頭の PR 宣言 + リンク直前 `※PR：` の両方、note は `#PR`/`#広告` を含める。

## 8. 運用フロー (役割分担)

| 工程 | 担当 |
|---|---|
| vertical ハブ (台帳 `affiliate.vertical-map`) の保守 | `affiliate-manager` (本ルール) |
| バナー / テキスト登録 (propose/register/direct) | `affiliate-manager` (skill `/register-affiliate-banner`) |
| 在庫整理・監査・dashboard (`/tmp` 生成・git 管理しない) | `affiliate-manager` (skill `/affiliate-improvement`) |
| compliance 監査 (孤立配置 / PR 表記 / 台帳未登録タグ) | `affiliate-manager` (skill `/audit-affiliate-compliance`、週次 CI `affiliate-dashboard-refresh.yml`) |
| 関連性監査 (記事意図 / survey / tag / 明示policy) | `affiliate-manager` (skill `/audit-affiliate-relevance`、同週次 CI) |
| クリエイティブ A/B 実験 (plan/start/observe/decide/close) | `affiliate-manager` (skill `/manage-affiliate-experiment`。勝者の自動反映は禁止) |
| 集約状態 (`affiliate-operations-latest.json`) の生成・計測ゲート判定 | 決定的スクリプト `build-affiliate-operations-state.ts` (手動実行。週次 CI `affiliate-ga4-weekly.yml` は広告停止に伴い 2026-12-03 に削除したので、`affiliate-operations-latest.json` は 2026-11-28 の生成で凍っている) |
| サイズ / vertical 規約の enforcement | `affiliate-manager` (audit `--check-size` + export validation + pre-commit §6.7/6.8) |
| imp / click / CTR の実測値取得 | `ga4-analyst` (分析は `affiliate-manager`) |
| effect/* 判定・改善ログ status | `improvement-triage` |
| R2 公開 | develop push → `publish-affiliate-ads.yml` (CI 自動) |
| 記事内手動配置 (`<affiliate-banner>` タグ) | `blog-editor` / `article-writer` (台帳登録は affiliate-manager) |

## 10. 自動 scout パイプライン (A8 高単価案件)

A8.net の高単価案件を **scout → 提携申請 → 広告コード取得 → SSOT 登録 → R2 公開** の閉ループで回す
(★現行 safe mode: 週次 cron は観測・承認照合・dry-run まで。scout/apply は `APPLY_NEW=0` で無効、
SSOT 実追記・push はオーナー承認の実行回のみ — 本節末「週次 cron の中身」参照)
(skill `/scout-asp`・agent `affiliate-operator` + `affiliate-manager`)。§7 の手動貼付 (`/register-affiliate-banner`) と
抽出仕様 (`a8-code-core.mjs`) を共有し、案件発見〜申請を自動化した上位互換。判定は全て決定的コード、agent の
意味判断は「pending-vertical の 10 軸解決」と「A8 UI 変化の診断」の 2 点のみ。

### 状態機械 (a8-catalog.json)

```
candidate → applied → approved → harvested → registered → published
既存提携の取り込み: import-partnered が A8 の提携中プログラムを直接 approved で登録 (candidate/applied を経ない)
分岐: rejected(審査落ち・再申請しない) / blocked(blocklist) / pending-vertical(map未解決・register不可) / error(step+screenshot)
```

- **既存提携の活用 (`import-partnered`)**: A8 で既に提携済みのプログラムは申請不要で harvest → register → 公開へ
  直行できる。`upsertApproved` が全ページ巡回で catalog に approved 登録 (既存 registered/published は巻き戻さない)。
- **apply は 1 クリックで送信確定** (A8 新コンソール仕様)。ボタンを押せた時点で申請済みとして扱い、週上限は
  「送信回数」で機械強制する (成功文言の検出に依存させない = 上限すり抜けの再発防止・2026-07-20 の 16/10 超過を是正)。

- 状態と遷移の検証は `a8-scout-core.mjs` (不正遷移は throw)。catalog は状態を巻き戻さない upsert。
- **審査あり案件は applied で待ち、check-approval が毎週 applied 全件を再走査**して approved に昇格 (再入設計)。

### スコアリング (curated 値・ハードコードしない)

`score = 0.40·rewardNorm + 0.25·epcNorm + 0.15·confirmNorm + 0.20·gapBonus`
(gapBonus: `inventory-latest.json` の gapVertical=1.0 / thinVertical=0.7 / 他=0.2)。係数・上限・blocklist・
vertical 写像・`weeklyApplyMax`・`minScore` の SSOT は `config/a8-curated.json`。

### 規律 (機械強制)

| 規律 | 手段 |
|---|---|
| **申請は週 `weeklyApplyMax` 件まで** (A8 スパム判定回避) | `check-a8-apply-budget.cjs` が apply 前に exit 1 で強制 |
| **申請対象は programId で明示指定する** (2026-07-28) | `apply --id <id1,id2>`。指定 ID が candidate に無ければ**中止**。指定しないと candidate を出現順に申請するため、スコアは高いがブランド不適な案件 (美容医療・探偵・高リスク金融等) に送信してしまう。**スコア式は単価と EPC で並べるだけでブランド適合を見ない**ので、対象選定は人/agent の意味判断 |
| **単価・EPC・確定率を catalog に保存する** (2026-07-28) | `upsertCandidates` の `pickEconomics`。欠損 (A8 が `-` 表示) で既存の実測を潰さない。これが無いと「高単価/高確定率で選ぶ」ができず `confirmedEpc`/`computePriority` が常に 0 を見る。**A8 は未提携でも EPC・確定率を開示する** (実測: カード 22 件中 16 件に実値) |
| **NG ジャンル (アダルト/出会い/情報商材/高リスク金融 等) は申請しない** | curated `blocklistKeywords` → status=blocked |
| **既存在庫と重複する案件は候補にしない** | `isDuplicate` (a8mat / title 一致) |
| **canonical 4 種以外のサイズは登録しない** | harvest 時 `parseA8Code` が non-canonical を弾く (§3 と一致) |
| **SSOT 追記は 4 ゲート通過必須** | `append-affiliate-ads.ts` が tsc → audit `--check-size` → export `--validate-only` → compliance `--check`。1 つでも fail で `git checkout` 復元 |
| **セッション失効で cron を壊さない** | isLoggedIn 失敗は catalog に error 記録して正常終了 (exit 0)。再ログインは人間 |

### 実行形態 (ローカル限定・Mac / Windows 両対応)

- Playwright プロファイル (`.local/playwright-a8-profile`) がローカルにあるため **GitHub Actions では動かない**。
  週次の巡回は、土曜の週次レビューの最初に手で回す週次の取得 (`npm run weekly:collect` = `scripts/scheduled/weekly-saturday.sh`) から 2026-12-13 に外した。広告を再開するときに `scout-asp-weekly.sh` を段へ戻す
  (それまでは手動または skill 経由で実行する)。
- **プロファイルのパス解決は Mac / Windows 両対応** (2026-07-28)。`process.platform` で分岐せず
  「Mac 本体チェックアウトが実在すればそこ、無ければ**このファイルから解決したリポジトリ root**」の
  フォールバック 1 本で決める (`a8-browser.ts` / `login.mjs` / `asp-browser-base.mjs` で同一規約)。
  Mac パスを直書きすると Windows で別ドライブ配下に空プロファイルを掘り、
  **「ログイン済みなのに未ログイン」**になる (doboku-note で実際に発生)。`process.cwd()` も使わない
  (実行ディレクトリ次第でプロファイルが分裂するため)。
- **申請サイト assert** (誤サイト提携の防止): この A8 口座は stats47 と doboku-note を登録している。
  apply は detail の `<select name="webSiteId">`、harvest は `<select name="websiteId">` (小文字 w・別名) を
  stats47 側に選んでから進み、**選べなければ中止する** (`pickTargetSiteOption`)。ラベル表記ゆれは
  候補配列 + 部分一致で吸収する。
- **初回と切れたときは人間**: `npm run auth:recover -- a8` で A8 にログイン (credential は env に置かない) → `scout --dry-run` で A8 の
  DOM をダンプしてセレクタ実機調整。これが済むまで cron を load しない。
- A8 の自動操作は会員規約上のリスクがあるため件数を保守的に開始する (`weeklyApplyMax` 初期 10)。

**★週次 cron の中身 (2026-07-27 実測に基づく改訂)**: シェルは `/scout-asp full` を LLM 経由で呼ぶのを止め、
**決定的スクリプトだけ**を順に回す (`check-approval` → `select-for-register --apply` → `harvest --limit 12`
→ `append-affiliate-ads` **dry-run** → catalog サマリ)。トークン消費ゼロで、意味判断が要る pending-vertical は
報告に留めて人間/agent に渡す。

- **`scout` / `apply` (新規申請) は既定で無効** (`APPLY_NEW=0`)。理由は在庫が制約でないことが実測で確定した
  ため: 提携済みで軸解決済みの 49 件のうち**配信中トップを確定EPC で上回るものは 0 件**、かつ GA4 は 28 日で
  clicks 9 件・CTR 0.079%。在庫を週 10 件増やしても収益は動かず A8 への申請リスクだけが増える。
  **再開条件** = GA4 の `affiliate_vertical` dimension が登録され軸別 CTR が読めること (§6)。再開は `APPLY_NEW=1`。
- **cron は SSOT (台帳 `affiliate.ads`) を書き換えない / develop に push しない**。台帳の無人書き換えは
  並行セッションとの git 競合を招き、push は R2 公開 = outward-facing になる。cron は catalog (機械 state) を
  進めるところまでで、実追記と push は `affiliate-manager` + 人間承認。

### 既存提携の配置と priority (収益最大化)

134 件の既存提携から「高 EPC×高確定率」を精選して配置する。同 vertical×枠は priority 上位 1 banner +
text 2 しか出ないため**全登録は無意味** (`select-for-register.mjs` で vertical 別上位 N=4 を精選)。

- **priority = 確定EPC バンド式** (`computePriority` / curated `priorityBands`): 確定EPC = EPC×確定率。
  80(≥1000)/60(≥300)/40(≥100)/20(≥30)/10(欠損)。targetRankingKeys 付与で +5。register 時に catalog
  entry の数値から決定的算出し、buildAdDraft の既定 50 を上書きする。
- **配置は既存フレームで自動**: ページ→vertical 解決 (CATEGORY/THEME/TAG_MAP) で既存枠 (ranking sidebar /
  blog rail・本文 / category・survey・theme の NativeAffiliateRow / area) に priority 順で出る。**新フィールドは
  足さない** (`vertical`/`priority`/`targetRankingKeys`/`locationCode` の 4 つで表現)。theme は
  `resolveAffiliateBannersByVertical` で既に vertical 解決広告を描画済み。
- **サイズは固定** (300×250 canonical 優先・無ければ text)。多くの A8 案件は canonical バナー非提供で text
  fallback が正常。harvest の `fetchAdCode` が canonical バナー優先・非 canonical スキップで選ぶ。

### 計測 (ad_id 単位 CTR) と改善ループ

- **ad_id 計測**: `affiliate_impression`/`affiliate_click` に `ad_id` (AffiliateAd.id) を送る (events.ts /
  AdImpressionTracker / TrackedAffiliateLink / 各 BannerAd・NativeAffiliateRow 呼び出し元)。GA4 で custom
  dimension `ad_id` (event scope) 登録が要る (**人間ステップ**)。登録前でも送信は開始してよい。
- **(not set) の扱い**: 過去データの大半が (not set) なのは dimension 登録前データの混入。fetch 期間を登録日
  以降に絞る (`fetch-affiliate-ga4.cjs`)。
- **✅ CTR 計測の修理 (2026-07-28 実施・要実測確認)**: 2026-07-27 の実測で、自前 impression が使っていた
  `ad_impression` が **GA4 の AdSense 連携が自動生成するイベント名と同じ**で、直近 7 日の 3,346 件は
  `adSourceName` が全件 AdSense (総数と完全一致 = **自前イベントは 1 件も記録されていない**)、
  つまり **CTR の分母が存在しない**状態だった。2 つの原因を両方直した:
  - **原因① (0 件の主因) → 修正済**: `AdImpressionTracker` が `firedRef.current = true` を
    `if (window.gtag)` ガードより**前**に実行しており、gtag (afterInteractive 遅延読み込み) 未準備の
    タイミングでは送信されないまま「発火済み」になり永久に失われていた。送信成功時のみ `firedRef` を
    立て、未準備なら 500ms × 最大 10 回リトライする形に変更。
  - **原因② → 改名済**: `ad_impression` → **`affiliate_impression`**。AdSense が同名イベントを
    大量生成するため自前分と区別できないのが理由 (予約名だから破棄される、とは断定していない —
    同じ予約名の `file_download` は自前パラメータごと正常に届いている)。
  - **過去に報告された「CTR 0.079%」等は affiliate の click を AdSense の impression で割った無意味な値**。
    採用してはならない (`evidence-based-judgment.md`)。
  - **✅ 確認済 (2026-08-02 実測)**: snapshot `data/affiliate/ga4-affiliate-2026-08-02.json` で
    `affiliate_impression` **3,400 imp / clicks 5 / CTR 0.147%**、`unsetVerticalRatio: 0`、
    `hasVerticalBreakdown: true`、dimension は `ad_id` / `affiliate_vertical` / `link_position` の
    3 種が引けた。**canonical 10 vertical すべてに実データがある**。
    → **dimension はパラメータ名に紐づき、イベント改名では再登録が要らない**ことが実測で確定した。
    詳細は `affiliate-improvement/reference/improvement-log.md` の `AFF-IMPRESSION-RENAME-01`。
  - **窓の読み方**: `affiliate_impression` は改名日 (2026-07-28) 以降にしか存在しない。
    28 日窓で取っても実質 6 日分なので、**28 日平均として読まない**。水準の評価は 2026-08-25 以降。
  - **下の「週次改善」(imp>500 で降格) は、CTR の分母が 4 週分たまるまで発火させない**。
    当面 priority は確定EPC 主導。
  - dimension 側は `affiliate_vertical` 等 6 個が **2026-07-06 登録済**、`ad_id` が **2026-07-28 登録済**で、
    いずれも上記実測で引けることを確認した。**未取得は `variant_id` / `experiment_id`**
    (`hasVariantBreakdown: false`) で、クリエイティブ A/B の判定にはまだ使えない。
  - **`other` を未写像ページ数として扱わない**。固定ハウスバナーなど vertical 非依存の枠も
    `other` を意図的に送るため、未写像と固定枠の合成値である。写像漏れは `other` の比率から推測せず、
    配置マップ (§12) の `unmapped.byReason` と ad_id / position 内訳で判定する。
- **週次改善**: imp>500 かつ CTR が vertical 中央値の 1/2 未満 → priority 1 バンド降格 (次点繰り上げ)。
  比較は experiment registry (weight 50/50) で。**週次 1 vertical 1 変更まで** (配信急変防止)。effect 判定は
  evidence-based (improvement-triage)。

### 役割分担 (2-agent)

| 工程 | 担当 |
|---|---|
| A8 ブラウザ操作 (scout/apply/check-approval/harvest) + pending-vertical 解決 | `affiliate-operator` (skill `/scout-asp`) |
| SSOT 追記 (`append-affiliate-ads.ts`) + commit/push (develop) | `affiliate-manager` (排他 writer) |
| R2 公開 | develop push → `publish-affiliate-ads.yml` (CI 自動) |
| 手動貼付での 1 件登録 (フォールバック) | `affiliate-manager` (`/register-affiliate-banner`) |

## 11. 3 ASP 提携運用とサイト帰属ガード (A8 / もしも / afb)

§10 の A8 scout が「A8 で何を見つけ何を申請したか」を扱うのに対し、本節は **3 ASP 横断で
「自社がどの案件をどの ASP で運用するか」** を扱う。doboku-note で 2026-07-27 に実機確定した実装を
2026-07-28 に移植し、対象サイトを stats47 側へ反転させた。

### 不変条件: 3 ASP すべてで stats47 と doboku-note が同一口座に同居する

切り替えずに読むと**他サイトのデータを自分のものと誤認する**。doboku-note では afb の走査で SID 不一致を
「警告して続行」した結果、別サイトの一覧を読んで「該当 0 件」と誤報告した事故が起きた。
判定は `packages/ops/src/ads/lib/asp-site-guard.mjs` に集約し、**不一致は例外で停止する**
(`--force` 相当の迂回手段を作らない。作れば必ず使われる)。

| ASP | 分離方式 | 対象 ID (stats47) | 切替の実装 |
|---|---|---|---|
| A8.net | `none` (切替 UI 無し) | 口座 mediaId `a25050375786` | 切替せず口座を assert。サイト分離は apply/harvest の `webSiteId`/`websiteId` select (§10) とレポート単位 |
| もしも | `url-param` | `638943` (doboku=672381) | URL の `shop_site_id`。申請フォームの select も選ぶ |
| afb | `chosen-widget` | `959426` (doboku=984453) | Chosen.js の**実クリックのみ有効**。URL も JS の change も効かない。`【SID】` を read-back |

- 判定順は **ID read-back が最優先**。ID が取れているとき禁止文字列 (他サイト名) は見ない
  — サイト切替 UI 自体が全サイト名を列挙するため必ず誤検知する。禁止文字列は ID を確認できない
  弱い判定のときだけ効かせる。
- `targetSiteName` は config `sites` マップの**キー** (`stats47`)、`targetSiteLabel` は ASP の画面に出る
  **表示名** (「統計で見る都道府県」)。select の option をキー名で探すと見つからず切替が黙って失敗する。

### 構成

| 役割 | 場所 |
|---|---|
| 接続設定 (URL / セレクタ / サイト ID / timeout) | `config/affiliate-asp.json` |
| サイト帰属の判定 (純関数・例外) | `packages/ops/src/ads/lib/asp-site-guard.mjs` (+ `__tests__/`) |
| ブラウザ共通基盤 (永続 context / dump / mask) | `packages/ops/src/ads/lib/asp-browser-base.mjs` |
| ASP 共通操作 (openAsp / ensureTargetSite) | `packages/ops/src/ads/lib/asp-browser.mjs` |
| 提携状態の実機照合 (read-only / `--write`) | `.claude/scripts/ads/affiliate-status.mjs` |
| 提携申請 (dry-run 既定 / `--commit`) | `packages/ops/src/ads/affiliate-apply.mjs` |
| operation plan / journal の I/O | `packages/ops/src/ads/lib/asp-operation-store.mjs` (判定は `asp-operation-core.mjs`) |
| lock / health の I/O | `.claude/scripts/ads/affiliate-ops.mjs` |
| afb 未提携案件の走査 | `.claude/scripts/ads/afb-scan.mjs` |
| afb 承認済み案件の広告原稿取得 | `.claude/scripts/ads/afb-harvest.mjs --id <PID[,PID]>` |
| もしも未提携案件の走査 | `.claude/scripts/ads/moshimo-scan.mjs` (stats47 で新規作成・移植元に無い) |
| 走査の vertical 抽出語 (afb / もしも共通) | `.claude/scripts/ads/lib/asp-vertical-keywords.mjs` |
| 3 ASP 横断の提携台帳 | `data/affiliate/affiliate-catalog.json` |

**`a8-catalog.json` とはマージしない。** あちらは A8 scout の状態機械、こちらは ASP 横断の運用判断。
広告そのものの SSOT は台帳 `affiliate.ads` で、いずれも配信データではない。

### 掲載適格性 gate

- `vertical` は広告意図の分類であり、掲載許可には使わない。掲載許可は catalog の program に置く
  `eligibility` だけで判定し、未設定は `pending` 相当として fail-closed にする。
- 語彙の SSOT は `config/affiliate-eligibility-policy.json`、判定と指紋の正規化は
  `packages/ops/src/ads/lib/affiliate-eligibility-core.mjs`。policy 外の status / risk / page type は拒否する。
- apply plan は `status=approved`、掲載対象が1件以上、risk が空の案件だけ生成できる。risk がある案件は
  `reviewedBy=owner`、有効な `reviewedAt`、案件単位の `evidence` がすべて揃った場合だけ許可する。
  `--force` 相当の迂回引数は作らない。eligibility 全項目は plan 指紋に含め、変更後の古い plan を失効させる。
- `targetRankingKeys` は hard allowlist。設定済み広告は key 一致の ranking ページだけに出し、blog 等で
  `rankingKey` が無い場合も除外する。blog の tag 解決不能・該当在庫なしは空を返し、別 vertical へ推測
  fallback しない。

### 規律

成果の取得元は A8 と楽天だけで、どちらも Mac が週次にログイン済みのセッションで読む (afb・もしもは 2026-10-19 に取得元から外した。`packages/ops/src/measurement/sources.mjs`)。以下の同一headed process制約は提携・原稿等のブラウザ操作に適用する。

| 規律 | 手段 |
|---|---|
| サイト帰属を確定できなければ 1 バイトも読まない | `assertSiteOrThrow` が例外。回避引数を作らない |
| 提携申請は既定 dry-run・実申請はオーナー承認 | `--commit` gate。Red Line 案件は `--commit` でも落とす |
| **`--commit` は plan 経由でしか通さない** | `--commit --plan <operationId>` のみ許し `--commit --id` を禁止する (`validateArgs`)。dry-run が `.local/affiliate-ops/plans/<id>.json` に「サイト・案件・対象数・ボタン文言」を焼き、commit 直前に同じ画面を再観測して `validatePlanForCommit` で突き合わせる。1 項目でも違えば押さず plan を `.expired.json` へ改名して残す。**id 直指定だと「見た画面」と「押す画面」が別 run になり、間の差し替えを検知できない** |
| **押した事実を先に書く** | `.local/affiliate-ops/journal.ndjson` に append-only で `planned → intent-recorded → sent → confirmed\|unknown`。押す直前と直後の 2 行は fsync まで完了させる。`sent` か `unknown` がある operation は `canAutoResend` が false になり **自動再送しない** (次は live reconciliation だけ)。途中で kill されても二重申請にならない |
| **ASP profile は 1 プロセスだけが開く** | `affiliate-ops.mjs lock acquire/release` (O_EXCL・pid+hostname 記録)。生存 PID の lock は奪わず、stale は age と PID 不在の両方を見てから回収する。並行で開くと Chrome がセッションを壊し、進行中の申請の状態が追えなくなる |
| 「一括提携申請へ」を絶対に押さない | ラベル完全一致 + 「一括」を含む候補を機械除外 |
| もしもの申請はサイト select を read-back 確認してから押す | `selectSiteInForm` が不一致で abort |
| 取得できなかった ASP を「提携なし」と混同しない | `affiliate-status` が判定不能として区別。一覧の実件数を必ず併記し「ID 0 件 = 提携ゼロ」と誤読させない (2026-07-28 に実際に誤読し、提携中 7 件・申請中 6 件を「0 件」と報告した)。**もしもは画面テキストに ID が出ない**が `hrefIdPattern` + `listScopeSelector` で抽出でき、行数と一致する (2026-08-04 実測: 提携中 32 行 = ID 32 件)。**A8 は `affiliate-status` に抽出パターンが無く常に 0 件**なので、A8 の提携状態は `a8-catalog.json` 側 (`check-approval`) で見る |
| 幻 ID を台帳へ書かない | `detectPhantomIds` が提携中∩申請中を自動除外し警告する。1 案件が同時に両方であることはありえないので、両方に出る ID は一覧行の外のページ共通リンク。2026-08-04 実測でもしもの `7630 / 7556 / 170` が該当し、うち 2 件が「台帳に無い実機の提携」と誤検出、1 件は過去の `--write` で実在しないエントリ (`moshimo-170`) として混入していた |
| 一覧行数と ID 数の一致を毎回確かめる | `checkIdRowParity` が乖離時に警告。ズレは `listScopeSelector` が一覧行に限定できていない (超集合) か取りこぼしのサイン。修正前は提携中 32 行に対し ID 35 件だった |
| もしもの不在を詳細ページで確定する | `affiliate-status --asp moshimo --verify-moshimo-details` は「プロモーション詳細」以降の単独行だけを読み、未申請/否認中を `none`、プロモーション終了を `unavailable` へ写像する。詳細が申請中/提携中なのに一覧に無ければ pagination/selector drift として全書き込みを停止する。read-only 実行で SID と件数パリティを確認後にだけ `--write` を付ける |
| 名前を推測で埋めない | `--write` の名前補完は afb = 4 行ブロックのプロモーション名 (`parseAfbBlocks`)、もしも = DOM 順 index 対応 (`zipNamesWithIds`) で、**既知名と照合が通ったときだけ**採用する。通らなければ補完せず報告に留める |
| 申請の完了を文言で判定しない | もしもの申請は **2 段階** (申請ページ →`/apply/confirm` で確定)。確認ページにも「申請」の語が出るため文言判定では未完了を成功と誤報する。完了は**申請中または提携中一覧に当該案件が現れたか**だけを根拠にする (2026-07-28 に 4 件を誤報)。★もしもは**即時承認**があり申請中を経ず提携中へ直行する (同日 4 件実測) — 申請中一覧だけ見ると成功を unverified と誤報する |
| ID 抽出は一覧行スコープに限定し、行数と一致することを確かめる | ページ全体の `a[href]` から拾うと**一覧行の外にあるページ共通リンクが混ざり超集合**になる。もしもは提携中・申請中の両ページに `promotion_id=7630 / 7556 / 170` の共通リンクがあり、2026-08-04 に提携中 32 行に対し ID 35 件を抽出、うち 2 件を「台帳に無い実機の提携」として**誤検出**した (両ページに同時に出る ID は論理的に一覧項目ではない、が発見の決め手)。config の `listScopeSelector` (もしも = `table a[href]`) で一覧スコープを明示し、ログの「一覧 N 件 / ID 累計 N 件」が**一致すること**を毎回確認する。afb は ID を `【PID:N】` の可視テキストから取るため本件は構造的に起きない |
| 認証情報を env / config に置かない | 人間が手動ログイン → 永続プロファイル |
| **afb はセッションを持ち越せない** | `sessionPersistsAcrossProcesses: false`。run のたびに `requiredlogin` へ落ちるので**毎回人間のログインが要る** (2026-08-21 実測: 180 秒待って一度も抜けなかった)。もしも・A8 は永続プロファイルでセッションが生きるため、無人で read-only 走査まで到達できる (同日 もしも実測: 提携中 39 行 / 申請中 37 行・SID 638943 assert ok)。**afb だけが構造的にオーナー工程**であり、3 ASP をまとめて「オーナー待ち」と扱わない |
| **afb 原稿は PID 明示・完全コードだけ取得する** | `afb-harvest.mjs` は approved の PID を最大12件まで明示指定し、stats47 SID `959426` の read-back と原稿ページの PID/name binding を通す。300x250→text→他 canonical の順で選び、`visit.php` と `lead/` ピクセルが揃わないコードは保存しない。保存先は `.local/affiliate-harvest/afb/` で、SSOT登録・push・公開は別工程 |

### 役割分担

| 工程 | 担当 |
|---|---|
| 状態照合 / 申請 / afb 走査 / ASP 間比較 / 台帳保守 | `affiliate-operator` (skill `/affiliate-operate`) |
| A8 の案件開拓・自動申請・広告コード取得 | `affiliate-operator` (skill `/scout-asp`) |
| 広告 SSOT 追記 + commit/push | `affiliate-manager` (排他 writer) |
| A8 成果レポート CSV の収集 | `a8-report-collector` (skill `/a8-report`) |
| 収集 CSV のデータ品質検査 | `a8-csv-auditor` |
| 初回ログイン・`--commit` の承認 | 人間 (オーナー) |

## 12. 配置マップ (ページ種別 × 枠) と 5 チャネルの役割分担

「どのページにどう出すか」の正典。2026-07-28 の全ページ棚卸しで確定した現状を固定する。

**広告の枠の台帳 (2026-10-29)**: 大きさの語彙・枠の種類 (確保する箱の寸法・受け入れる大きさ・表示する画面幅)・
ページごとの置き方・共通のルール (枠同士を隣り合わせにしない・最初の画面に置かない。本文の AdSense の数の上限は 2026-11-12 に撤廃) の正本は
`data/affiliate/ledger/placements.json` (schema `config/schema/ads.placements.schema.json`)。台帳に載せたページの種類 (2026-10-30 から全ページ) は、
下の表よりも台帳が正で、`apps/web/src/lib/__tests__/ad-placements.test.ts` がコードの枠の並び・隣接・登録の大きさを照合する。
新しい大きさを登録する前に台帳の `sizes` に載せて判断する (一点物 7 件は `undecided` としてオーナー判断待ち)。
開発中の広告の代わりの表示と本番の予約の高さは、台帳の箱 (本番の実測。モバイルで違う枠は `mobileHeight`) で描く。AdSense の枠 (`AdSenseAd`) は台帳の箱 `slotBox` が必須で、渡し忘れは型検査で止まる (2026-10-30。それまではブログ本文・ページ末の関連コンテンツ型・市区町村のページ末が台帳を通らず、形式ごとの既定値 120px・300px で本番の実測 280px・466px より小さく確保していた)。台帳のページの一覧 (`pages`) は 2026-10-30 に全ページへ広げ、台帳の枠の部品を置いたファイルが台帳に無いとテストが止める (枠の部品そのものと、ランキングの節を組み立てるファイルは除く)。広げたときに見つかった実際の隣り合わせ 9 か所 (右レールの広告の連続・ページ末の PR の列と関連コンテンツ型) は同日に直した: 並べ替え (カテゴリの本文と右レール・調査)、関連コンテンツ型を外す (比較・タグ・注意の無い調査)、縦長の枠を外す (ホームの縦長バナー・一覧の右レールの縦長の AdSense)。ホームの右レールは AdSense と PR の間に運営者のプロフィールを挟む。残る `knownAdjacentReason` は同時には出ない枠 (AdSense の停止/再開・ブログの A/B・描き分けの分岐) だけ。置き方は枠を置くファイル (`source`) と目印 (`marker`) で照合し、枠同士の隣り合わせは理由付きの例外 (`knownAdjacentReason`) だけを許す (2026-10-29 にランキングの 3 件を並べ替えで解消し、例外は 0 件。本文末は関連ランキングを挟み、右レールは PR を 1 つの枠 (固定と文脈のバナーで最大 2 枚・楽天の商品カードも同じ枠) にまとめて調査のカードと分野のランキング一覧の間に置いた。AdSense 上段はデスクトップで最初の画面に入ることがあり、これは共通のルールの例外としてオーナー判断済み)。
本文の PR の列 (`NativeAffiliateRow`) はバナーを原寸 (300px) より縮めず、本文の幅に入る数だけ 1 行に並べる (2 列 608px / 3 列 916px / 4 列 1224px の本文の幅から。ブラウザの幅では決めない。2026-10-29 オーナー決定)。右レールが本文の下に積まれたときは 640px 以上で 2 列の格子にする (`ArticleShell`)。
下の表の themes の「theme-end 300×250」は、2026-10-29 時点のコードには存在しない (台帳はコードの実際の配置を書いた)。

### 枠の現状

| ページ種別 | アフィリ枠 | 解決キー |
|---|---|---|
| blog | 本文 banner / 本文 text (自動挿入 最大4) / 右レール banner / ハウス枠×2 | surveyIds → tagKeys → vertical、記事タイトル・副題 → 品目／単一県 |
| ranking | ハウス枠 / `AffiliateAdSlot` (banner1→text2→AdSense) / native ≤4。AdSense停止中は本文中段 banner 1 + 右レール banner ≤2 を上段へ移設。**家計調査系は本文の A8 (上段 in-content + 中段 native) を出さず、中段を楽天カードへ置換** (モバイル=商品軸 `rakuten-native`、デスクトップ=1位県の地域軸 `furusato-native`。右レール商品カードはデスクトップ限定 `hidden lg:block`。除外リストは据え置きでレールへ流さない。2026-09-16) | **categoryKey → vertical** (tagKeys 優先・空なら categoryKey)、ランキング名 → 品目 |
| category / tag | native ≤4 / ハウス枠 | `CATEGORY_FALLBACK_TAGS` / tagKey |
| survey | native ≤4 | 所属ランキングの categoryKey 最頻値 → vertical |
| themes | native ≤4 / theme-end 300×250 | relatedArticleTagKeys → 無ければ `THEME_AFFILIATE_MAP` (本文中央ハウス枠は 2026-08-06 撤去。bespoke の themes/local-finance は InContent×2 のみで native なし) |
| areas 県 | ハウス枠 / `AreaBannerAd`。AdSense停止中は本文中段 banner 1 | `area-sidebar` / 本文は `furusato` vertical / 5桁県コード |
| areas 市区町村 | `AreaBannerAd` | `area-sidebar` / 親県コードへ正規化 |
| areas 市区町村 カテゴリ (`/areas/*/cities/*/<categoryKey>`) | native ≤3 (`position=city-native`) | URL の categoryKey → vertical (2026-09-02) |
| japan (`/japan/<themeSlug>`) | native ≤3 (`position=japan-native`) | 都道府県テーマと同じ slug → `THEME_AFFILIATE_MAP` (2026-09-02) |
| municipalities テーマ (`/municipalities/themes/<slug>`) | native ≤3 (`position=municipality-theme-native`) | `MUNICIPALITY_THEME_AFFILIATE_MAP` (2026-09-02。slug を足したら写像も足す — 契約テストが全件を要求) |
| municipalities ランキング (`/municipalities/ranking/<key>`) | native ≤3 (`position=municipality-native`) | metric config の `category` → vertical (2026-09-02) |
| home | ハウス枠 / native ≤4 (economy 固定) / 右レールの PR 1 枚 (AdSense との間に運営者のプロフィール。縦長の枠は 2026-10-30 に外した) | 無し (vertical 解決の手掛かりが無いページ) |
| compare | native ≤4 | categoryKey → vertical |

>
> **2026-09-02 の全ページ棚卸し**: GSC 2026-W35 の imp を route 別に集計し、枠の無い route が
> `/japan` (54 imp/週)・`/municipalities` (0)・`/geo` (0)・法務ページだけであることを確認した。
> japan / municipalities / 市区町村カテゴリは上表のとおり既存の写像で native 枠を足した
> (vertical を推測しない = 写像が無ければ描画しない)。`/geo` は
> `geo-analysis-standards.md` が canonical ページの構成を規定しているため触っていない。
> **最大の穴は blog だった**: 公開 523 記事のうち 212 記事 (ブログ imp の 56%) でタグが
> vertical に解決されず、本文 3・末尾 1・右レール 2・テキスト 4 の枠がすべて空 (ハウス枠と
> 楽天カードだけが出る)。`TAG_AFFILIATE_MAP` に 75 タグを足し、記事数 311→363 /
> imp 44%→89% に上げた。寄せ先は同じ主題の CATEGORY / THEME 写像に揃えている
> (`affiliate-category-map-contract.test.ts`)。残る 160 記事 (imp 11%) は地名・公務員向け
> how-to 等の**意図の無い記事**で、rules §4 のとおり推測で埋めない。

> **★`RankingItem.tags` は空である前提で設計する (2026-08-06 実測)**: tags の SSOT である
> `MetricConfig.tags` は 2026-06-03 に型へ追加されて以来 **2,295 config すべてで未記入**で、
> ranking の native 枠は一度も描画されていなかった。型・builder・描画は揃っているのに
> 供給だけが無い「宣言されているが誰も書かない SSOT」で、型検査でも lint でも見えず、
> 本番 item.json を実測して初めて判明した。**tagKeys 単独で解決を打ち切らず、必ず
> categoryKey → vertical へフォールバックする** (全 ranking item が categoryKey を持ち
> `CATEGORY_AFFILIATE_MAP` が 17 軸すべてを写像するため、在庫がある限り枠が埋まる)。
> ゲート: `features/ranking/__tests__/native-affiliate-resolution-contract.test.ts`。
> tags を将来 SSOT として使うなら、まず**書き手**を用意すること。

> **2026-07-28 に埋めたギャップ** (すべて既存コンポーネントの再利用): 写像なし 6 category の追加
> (unmapped 7,866 → 783 imp) / survey の tag ハードコード撤廃 / areas 県ページの `AreaBannerAd`
> (枠名と描画位置の不一致を解消) / home・compare のアフィリゼロ / 楽天商品カードの新設。
>
> **home に vertical 解決を持ち込まない**。訪問者の意図が確定しないページで軸を推測すると、
> 意図不一致の広告を最上位に置くこと (§5 の禁止事項) と実質同じになる。ハウス枠と
> economy 固定 native に留める (economy は GSC 実測で検索意図の最多クラスタ)。

### 枠の拡張 (2026-08-04・impression 最大化)

計装の網羅 (analytics-event-standards.md) と同時に、**在庫を使い切る方向へ枠を増やした**。
在庫は 260 件あるのに 28 日で impression が付いたのは 84 件だけで、同一 vertical × 枠が
banner 上位 1 + text 上位 2 で頭打ちだったため。

| ページ | 追加した枠 | 解決 |
|---|---|---|
| blog 本文 | **A/B**: `text` 版はテキスト 3 本 (従来通り) / `banner` 版は 300x250 を 3 枚。slug ハッシュで記事ごとに固定 (実測 432 記事で 219/213)。GA4 は `experiment_id=blog-inbody-format` / `variant_id=text\|banner` | 出典調査 → tagKeys → vertical で 6 件解決し用途別に切り出す (2026-09-03) |
| blog 記事末尾 | **常に 300x250 バナー 1 枚** (`variant_id=end-banner`)。完読者は意図が強いため A/B の対象外 | 同上 |
| blog 右レール | 300x250 を最大 2 枚。**右レールはバナーのみ**でテキストは本文 inline に寄せる方針は不変 | 同上 (本文で使った分より後ろを回し重複回避) |
| ranking 右レール | 1 → **2 枚** (`AffiliateAdSlot bannerLimit`) | categoryKey → vertical |
| ranking 記事下 | ネイティブ 4 件の直後に **300x250 を 1 枚** (`position=ranking-end`) | tagKeys → vertical で 5 件解決し 5 件目を使う |
| themes 末尾 | **300x250 を 1 枚** (`position=theme-end`) | relatedArticleTagKeys → 無ければ THEME_AFFILIATE_MAP |
| ranking 本文中段 (AdSense停止中) | 横長バナーを **1 枚** (`position=ranking-incontent`)。既存 native 解決結果の先頭を使い、読了枠からは除外して本文内重複を防ぐ。2026-11-12 から解説の後の段は AdSense 1 つ (幅いっぱい) だけで PR を出さないので、個別ページの抑止リストは削除した | tagKeys → 無ければ categoryKey → vertical |
| ranking 右レール (AdSense停止中) | 従来の最大2枚を、停止した上段 AdSense 枠へ**移設**。枚数は増やさず初期 viewability を改善する | categoryKey → vertical |
| areas 県 本文中段 (AdSense停止中) | 横長バナーを **1 枚** (`position=area-content`)。在庫が無ければ空枠を作らない | `furusato` vertical |

**在庫が足りなければ枠は描画しない** (空枠を作らない)。ranking / themes の末尾バナーは
「解決 5 件目」なので在庫 4 件以下の vertical では出ず、ネイティブ枠との重複も起きない。

> **viewability 閾値 (50% × 1 秒) は変更しない。** 緩めれば impression は増えるが、
> それは実態の改善ではなく指標の水増しで、過去の窓と比較できなくなる
> (`.claude/rules/evidence-based-judgment.md`)。impression を増やすのは
> **計装の網羅と枠の追加だけ**で行う。

> **AdSense は 2026-10-11 に手動枠だけで再開した** (正典 `docs/00_プロジェクト管理/02_事業戦略.md` §4.1・
> 2026-10-11 に再開済み。配置の見直しは improvements `ADSENSE-PLACEMENT-01`)。`ADSENSE_DISPLAY_ENABLED` は `true`。本文書に残る「AdSense 停止中」の枠
> (ranking 本文中段の banner・右レール上段への移設・areas 県の本文中段) は、再開で AdSense に戻った。
> 再開日を境に、これらの枠を含むアフィリエイトの効果判定は前後の窓を比べない。止めるときは
> `ADSENSE_DISPLAY_ENABLED` を `false` に戻せば停止中の配置に戻る。
>
> **★AdSense の広告インテントは禁止**:
> AdSense 管理画面の `広告 > stats47.jp > 編集 > インテント重視のフォーマット` で
> 「広告インテント」をオフに保つ。加えて `app/layout.tsx` と `app/global-error.tsx` の
> `<body>` に Google 公式の `google-anno-skip` を常設し、管理画面の設定が変わっても
> リンク・アンカー・チップを全ページで挿入させない。この class は外さない
> (自動広告や広告インテントが管理画面で誤ってオンになったときの二重防御)。
> 公式仕様: https://support.google.com/adsense/answer/13844047
>
> **★再開したら必ず本文書き換えの smoke も回す**:
> `npx playwright test --config playwright.smoke.config.ts third-party-dom-injection`
> (`apps/web/tests/smoke/third-party-dom-injection.spec.ts`)。
> 2026-08-04 に**自動広告**が出典テキストの語を `href="#"` のリンクへ置き換えた
> (「出典: 人口動態統計」の「統計」だけがリンク + アイコンになる)。出典の信頼性を損ない、
> PR 表記の無い広告リンクが引用文の中に生まれる。オーナーが 2026-08-21 に自動広告の設定を
> 解除した。停止中の smoke が緑なだけでは証拠にならないため、静的契約テストで
> `google-anno-skip` の常設を検査し、再開後は実ページでも再確認する。

### 5 チャネルの役割分担 (混ぜない)

| チャネル | 役割 | 使いどころ | SSOT |
|---|---|---|---|
| `AFFILIATE_ADS` (vertical 解決) | 汎用の自動配置。**基本はこれ** | ページ意図に自動追従させたいとき | 台帳 `affiliate.ads` |
| `targetRankingKeys` | **ページ限定配置** | 高EPC 案件を特定ランキングだけに当てる | 同上 (フィールド) |
| `SIDEBAR_PROMO_BANNERS` | 対象ランキング限定の固定案件枠 | labor の対象keyのみ。本文・通常レールとの同一案件重複は禁止 | `constants/sidebar-banners.ts` |
| 直接配置台帳 | 記事本文の href 直書き | 記事と案件の 1:1 編集判断 | 台帳 `affiliate.direct-placements` |

> **楽天市場の商品カードと返礼品カードは 2026-11-06 に撤去した (オーナー判断)。** 2 か月で 40 クリック・注文 0 件で、共通の案件を上回る実測が無いため。
> 日次同期 (`sync-rakuten-catalog.yml`)・楽天 API の取得・品目語の生成物も一緒に撤去した。楽天アフィリエイトの案件 (楽天カード) と成果の記録は残す。
> 復活させる前に、撤去のコミットと共通の案件の試験結果を読む。

### 需要 × 供給の突合は機械が行う

`.claude/scripts/ads/build-placement-map.mjs` が GSC ページ別実測 × 在庫 × 確定EPC を突合し
配置マップ (要約・1MB 未満) とページ別の明細 (約 6.7MB) を生成する (週次 cron `affiliate-dashboard-refresh.yml`)。
週次の生成物は workflow の artifact `affiliate-audit-state` が持ち、git には置かない (2026-11-30 オーナー判断。workflow に書き戻しの権限を足さない)。
読むときは `node .claude/scripts/ads/fetch-placement-map.mjs` で最新の成功 run から `.local/affiliate-placement-map/` の
`placement-map-latest.json` と `pages-latest.json` へ取得する。生成から 8 日を超える・1MB を超える・生成に失敗した run のときは取得せずに止まる。
**目視 JOIN で propose しない** — 再現性が無く見落とすため。判定は `lib/placement-map-core.mjs` (テスト付き)。

出力の読み方:
- `gaps[].kinds` — `banner-zero` / `text-zero` (在庫欠落) / `oversupply` (在庫過多・仕入れ優先度↓)
- `unmapped.byReason` — **意図未解決または広告なし方針に該当するGSC検索表示数**。広告表示の実測ではない。nullを写像追加で機械的に埋めない
- `reverseCandidates` — 確定EPC 上位の未接続案件 + 当て先 ranking キーの suggest。
  **`shared: true` は doboku-note と同一 A8 口座で共用している案件**で、EPC は口座横断の実績。
  stats47 単独の実力として扱わない。`suggestedRankingKeys` は候補であって適用ではない
  (ブランド適合の意味判断は agent/人)

## 9. 関連

- 自動 scout: skill `.claude/skills/ads/scout-asp/SKILL.md` / agent `.claude/agents/affiliate-operator.md` /
  コア `.claude/scripts/ads/lib/{a8-scout-core,a8-code-core,a8-append-core}.mjs` (+ `__tests__/`) /
  ブラウザ `.claude/skills/ads/scout-asp/scripts/{a8-browser.ts,login.mjs}` /
  カタログ `data/affiliate/a8-catalog.json` / curated `config/a8-curated.json` /
  週次 `scripts/scheduled/scout-asp-weekly.sh` (週次の取得 `weekly-saturday.sh` から呼ぶ) /
  追記ゲート `.claude/scripts/ads/append-affiliate-ads.ts` / 申請上限 `packages/ops/src/ads/check-a8-apply-budget.cjs`
- 3 ASP 提携運用 (§11): skill `.claude/skills/ads/affiliate-operate/SKILL.md` / agent `.claude/agents/affiliate-operator.md` /
  設定 `config/affiliate-asp.json` / 台帳 `data/affiliate/affiliate-catalog.json` /
  コア `.claude/scripts/ads/lib/{asp-browser-base,asp-browser,asp-site-guard}.mjs` (+ `__tests__/`) /
  実行 `.claude/scripts/ads/{affiliate-status,affiliate-apply,afb-scan}.mjs` /
  移植元 doboku-note `scripts/{lib/asp-*.mjs,affiliate-status.mjs,affiliate-apply.mjs,afb-scan.mjs}` (2026-07-28 移植)
- SSOT データ: 台帳 `affiliate.ads` (自動配置)・`affiliate.offer-profiles` (案件)・`affiliate.direct-placements` (直接配置)・`affiliate.vertical-map` (意図軸の対応表)
- 意図ハブの読み込み口と解決の関数: `apps/web/src/features/ads/constants/affiliate-category.ts` (`AffiliateVertical` / 対応表 6 つ / `adVertical`)
- 型ソース: `apps/web/src/features/ads/types/index.ts` (`AffiliateAd.vertical` / `AffiliateDirectPlacement`)
- 配信解決: `apps/web/src/features/ads/services/resolve-affiliate-ad.ts` / `repositories/affiliate-ad-snapshot.ts`
- 生成/検証: `apps/web/scripts/export-affiliate-ads-snapshot.ts` (vertical validation) → R2 `app/affiliate-ads/all.json`
- 監査/lint: `.claude/scripts/ads/audit-affiliate-inventory.ts` (vertical カバレッジ + `--check-size`) /
  `.claude/scripts/ads/audit-affiliate-compliance.ts` (直接配置・PR 表記)
- 配置マップ (§12): `.claude/scripts/ads/build-placement-map.mjs` + `lib/placement-map-core.mjs` (+ `__tests__/`)
  → 週次 `affiliate-dashboard-refresh.yml` の artifact (読むときは `.claude/scripts/ads/fetch-placement-map.mjs`)
- 楽天動的 (§12): `apps/web/src/features/ads/lib/rakuten-api.ts` /
  `constants/{furusato-nozei,product-keywords}.ts` / `components/{FurusatoNozeiCard,RakutenItemsCard}.tsx`
- 機械状態: `data/affiliate/{affiliate-operations-latest,inventory-latest,compliance-latest}.json` / 実験台帳 `data/affiliate/experiments.json`
  (生成: `build-affiliate-operations-state.ts` + 週次 CI。**在庫数・gap は state から読む — 文書に固定しない**)
- GA4 計測: `.claude/scripts/ads/fetch-affiliate-ga4.cjs` / `apps/web/src/lib/analytics/events.ts`
- agent: `.claude/agents/affiliate-manager.md` / `.claude/agents/affiliate-operator.md` (§11)
- skill: `/register-affiliate-banner` / `/affiliate-improvement` / `/audit-affiliate-compliance` / `/manage-affiliate-experiment` / `/affiliate-operate` (§11)
- 戦略: `docs/00_プロジェクト管理/02_事業戦略.md` §4.9-6 / 実装規約: 本書 §0-6・§12
- ASP継続運用の実装の記録: `docs/02_実装計画/42_アフィリエイトPlaywright継続運用・安全化実装仕様.md` (停止中。未完了のカードは 2026-12-04 に閉じた)
