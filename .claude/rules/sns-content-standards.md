---
paths:
  - ".claude/{scripts/sns,scripts/instagram,skills/sns}/**"
  - "data/sns/**"
  - "apps/{remotion,admin}/**"
  - "docs/10_SNS戦略/**"
  - ".claude/agents/{x-strategist,instagram-strategist,sns-*,trend-scout}.md"
---
# SNS コンテンツ標準 (チャネル戦略 + 投稿雛形 + 頻度リミットの正典)

stats47 の SNS 運用 (X / Instagram / Threads / note) における**実行規約の単一ソース (SSOT)**。
SNS 投稿を企画・生成・投稿・計測する agent / skill / 人間はこれに従う。
統計画像内の文言は4媒体共通の[最小テキスト規約](chart-image-copy.md)に従う。
投稿画像の発行元表現は [`デザインシステム`](../../docs/01_技術設計/04_デザインシステム.md) の「地域のデータアトラス」を共有し、画像種別の寸法・生成・配信は `.claude/rules/ogp-image-standards.md` を参照する。投稿本文・データ・画像形式の個別契約は本規約を正典とする。

> [事業戦略 §6](../../docs/00_プロジェクト管理/02_事業戦略.md) が投資判断、[SNSコンテンツ設計](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md) が選定・品質・効果判定を持つ。
> 公開可否・頻度上限・承認経路は本規約を優先する。見本の比較や週次計画を再開の承認と解釈しない。

---

## 0. チャネル別の位置づけ (2026-12-20 更新)

> **2026-12-29 オーナー決定**　YouTube は撤退のまま、地方財政の長い解説動画 **1本だけ** を例外として公開準備する。対象は投稿台帳の1432 (`finance-black-but-tight`) で、公開はオーナーが題名・説明文・サムネイルを確認した後。公開から28日間は次の動画を足さず、反応を見てから再開するかをオーナーが決める。測るものと基準は[実験の台帳](../../data/business/experiments.json)の EXP-018。ショート・投稿の自動化・量産は復活させない。

> **2026-12-28 オーナー決定**　1月の次週案の自動制作を止め、見せ方の違う動画の見本作りに切り替える。朝の定例から `sns-next-week` の段を外した (12月の21本の計測は続ける)。
> 最初に作るのは **GIS重ね・寄る地図・地図クイズ** の内部見本。同日の追加指示で、立体・人の流れ・年ごとの変化・1枚画像など動画と画像の両方へ広げる。`.local/video-review/` で確認するまでとし、投稿・予約・投稿台帳への登録はしない (承認した56本は下の追加指示に従う)。型の採用と配信はオーナーが見本を見てから決める。
> 直下の 2026-12-20 追加決定は、この決定で実行しない (経緯として残す)。
>
> **2026-12-28 オーナー決定**　見せ方の違う動画・画像の実験を、X・Instagram とも1日2本、2027年1月4〜17日に行う。[56本の案](../../data/reviews/analyses/2026-12-28-sns-visual-formats.md)をオーナーがすべて承認した。配信するのは投稿台帳の1218〜1273だけ。Xは12:15と20:00に予約し、Instagramは10:00・17:00以降の当日の自動実行で出す。2026年12月29日のオーナー指示で、Instagramの1246 (動画・7:00) と1247 (画像・17:00) だけを同日に前倒しし、実際の送信を確かめる。補充と翌日への繰り越しはしない。期間後は止めて反応を比べる。
>
> **2026-12-29 オーナー決定**　上の「期間後は止める」を改め、食費のレシート (47本)・実物の量 (17本)・予想を裏切る (15本) の79作品を続けて出す。オーナーが全作品の日時と投稿文を承認した。配信するのは投稿台帳の1274〜1431だけ。Xは2027年1月18日〜2月26日の12:15と20:00に予約し、Instagramは1月25日〜3月5日の10:00・17:00以降の当日の自動実行で出す。どちらも1日2本まで。補充と翌日への繰り越しはしない。
>
> **2026-12-29 オーナー決定**　続けて「高校卒業後の100人」の47作品 (47都道府県) を出す。配信するのは投稿台帳の1433〜1526だけ。Xは2027年2月27日〜4月14日の12:15か20:00に予約し、Instagramは同じ作品を1週間後の3月6日〜4月21日に、10:00・17:00以降の当日の自動実行で出す。どちらもこの型は1日1本で、全体では1日2本まで。空いている枠は「年代の流れ」の47作品のために残し、人の移動の2026年分が公表されて作り直し、オーナーが承認するまで配信しない。補充と翌日への繰り越しはしない。

> **2026-12-20 追加決定**　12月の21本の初週集計後、次の７日間に限り[次週案の制作と承認](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#次週案の制作と承認)を実行する。自動化は制作・機械審査・未承認の下書きまで。Xは１日２本、Instagramは１日１本を上限とし、投稿台帳に `next_week` がある行だけは §3-1 の一括承認経路から除き、管理画面で本人が内容と日時を確認して個別に承認した版だけを予約する。未承認・失効・見送りは補充しない。通常配信は引き続き停止。

> **2026-12-20 オーナー決定**　X は12月20日から26日までの７日間、日本時間の昼と夜に各１本まで。初日は[第一候補](../../data/sns/experiments.json)の1197・1199を１月から前倒し。追加候補は[投稿台帳](../../data/sns/posts.json)の1201〜1212に限定し、画像・本文・数値・リンクの審査と §3-1 の個別承認を経た行だけを予約する。下書きの日時は希望枠。未承認、期限超過、既存予約との重複は配信せず、自動で補充・繰り越しをしない。期間後は停止して送客を判定する。
>
> Instagram は同日決定で12月20〜26日の19:03以降、当日１本まで。承認済み1198・1200は20・21日へ前倒し。22〜26日は1213〜1217の審査済み動画に限り、各投稿のオーナー承認と「食費」リンクの実機確認後に予約。未承認・重複・時間超過は補充せず、翌日に送らない。通常配信とThreadsの停止は継続する。

> **2026-12-09 オーナー判断: X・Instagram・Threads の投稿を止め、SNS の戦略を練り直すまで再開しない。**
> 内部比較に限り、公開済みの統計を使った見本をローカルで確認できる。見本は配信に転用しない。
> 新しい投稿・下書き・予約を作らない。再開は練り直した戦略をオーナーが決めてから行い、下表の目標と頻度は再開の時点で決め直す
> (下表と §1 以降は停止前の規約の記録)。投稿記録の台帳・トークンの延長・メトリクスの週次取得・R2 の動画掃除は動かしたままにし、
> 投稿したかの確認 (`sns-verify-threads-posted.yml`) と週次レポート (`sns-weekly-report.yml`) は `gh workflow disable` で止めた (再開は `gh workflow enable`)。

| チャネル | 位置づけ | 目標 | 頻度上限 | 主フォーマット | primary agent |
|---|---|---|---|---|---|
| **Instagram** | **停止中 (2026-12-09〜・戦略の練り直しまで)**。停止前は主力 | フォロワー 10K (2027-02)・保存率 | カルーセル 1 / 日 (曜日で切り口を回す・§2-3c) + リール 1 / 週 | 切り口別カルーセル / Reels | `instagram-strategist` |
| **X** | **停止中 (2026-12-09〜・戦略の練り直しまで)**。停止前は自動化・トレンド瞬発 | 1-2K 維持・サイト送客 | 予約 3 / 日 (引用RT を含め 1 日 ≤ 3) | ランキング / 地域 / テーマ投稿 / 引用RT | `x-strategist` |
| **note** | 外部衛星 | stats47 への送客 | 上限なし (2026-08-03 オーナー判断で撤廃・下記) | 広い検索意図の記事 | `note-manager` |
| **Threads** | **停止中 (2026-12-09〜・戦略の練り直しまで)**。停止前は新規 (2026-09-23〜) | サイト送客・IG 以外の Meta 面の反応検証 | 予約 2 / 日 (X の朝枠・昼枠の題材を 10 時台・17 時台に転用。Playwright で Threads Web の予約機能を使う `/publish-threads`。予約は同時 25 件までなので枠が空いたら補充) | テキスト + 画像 1 枚 | `x-strategist` |
| **YouTube** | **撤退 (恒久・2026-12-03 オーナー判断: 収益化の見込みが無い)** | — | **0 (投稿しない)** | — | — |
| **TikTok** | **撤退 (恒久)** | — | **0 (投稿しない)** | — | — |

### 差別化軸

地元を調べたい、家計の違いを知りたいという問いを起点にする。比較可能な数字と地図で意外性を示し、投稿の中で答えを出す。
サイトでは地域や期間を選び直せるようにする。地域への偏見、不安の煽り、相関を因果に読み替える表現は避ける。

---

## 1. 頻度リミット (機械的に守る禁止事項)

| ルール | 値 | 根拠 |
|---|---|---|
| **TikTok・YouTube に投稿しない** | 0 | 撤退恒久 (YouTube は 2026-12-03・収益化の見込みが無い)。例外は §0 の1本 (EXP-018) だけ |
| **X は 1 日 3 本まで** (`X_DAILY_MAX=3`) | ≤ 3 / 日 | スパム判定回避。予約 + 引用RT + ニュース連動の合算 |
| **X 定型ストックは 1 日 3 本** (`X_WEEKLY_TARGET_MIN=21` / `X_WEEKLY_TARGET_MAX=21`) | 21 / 週 | 2026-09-23 夕方のオーナー判断で同日朝の「週 2-3 本」を撤回。1 日の 3 枠は時間をずらし、ランキング・地域・テーマなど型を混ぜる。同じ指標・同じ県・同じテーマを再投稿しない |
| **X 引用RT は 1 日 3 本まで** | ≤ 3 / 日 | 上記 1 日上限の内数。スパム判定回避 |
| **Threads は 1 日 2 本** | 2 / 日 | 2026-09-23 新設。`plan-from-x.cjs` が 1 日 2 件だけ下書きにする。本文 500 字以内。Threads 側の予約は同時 25 件まで (実測) |
| **IG は Graph API 25 件/24h 上限** | ≤ 25 / 24h | Meta 制約 |
| **IG カルーセルは 1 日 1 本・同じ切り口を 2 日続けない** | 1 / 日 | 2026-09-23 オーナー判断。本数ではなく切り口の変化で伸ばす (§2-3c) |
| **同一内容の連投禁止 (全チャネル)** | — | インプレッション食い合い。X は `lint-x-captions.cjs` の類似度チェックで機械担保 |
| **X 引用RT は 72h 以内のツイートのみ・炎上/政治回避** | — | ブランド毀損防止 |

これらは skill 実行時にガードスクリプトが検証する (X = `check-x-post-budget.cjs`)。
新規投稿スキルを作る場合は本表を必ず参照し、上限を超える経路を作らない。

> **例外: Instagram 量産実験 (2026-07-12〜2026-08-10)**。オーナー判断 (2026-07-11) で §0 の
> 「カルーセル 2 + リール 1 / 週」を期間限定で停止し、**1 日 3 本** (既存予約リール 16 本 + ランキング
> 画像 74 本 = 90 本、Graph API 25 件/24h の範囲内) を実地検証する。配信は
> `post-instagram-scheduled.yml` の cron ×3 (08:03/12:03/19:03 JST) + `instagram-w29-schedule.json`
> (エントリの `time` で枠指定、`ig-posted-log` で二重投稿防止)。効果は `/update-sns-metrics` +
> sns-weekly-report でリーチ・保存率を計測し、**悪化が確認されたら w29 の残エントリ削除で即時停止**する。
> 期間終了後は既定に戻った。2026-09-23 以降の既定は §2-3c の曜日ローテーション。

> **機械が読む値の正本は台帳 `sns.x-catalog`** (`data/sns/x-catalog.json` の `quota`)。上表の `X_DAILY_MAX` は `quota.dailyMax`、
> `X_WEEKLY_TARGET_MIN` / `X_WEEKLY_TARGET_MAX` は `quota.weeklyTargetMin` / `quota.weeklyTargetMax` にあたり、
> `packages/ops/src/sns/x-catalog.cjs` が読む。**値を変えるときは台帳を編集する** (guard / 候補選定数 / schedule 割付の全系に波及する)。
> 上表は判断と理由の記録で、この文書の数字を書き換えても機械の挙動は変わらない。

---

## 2. 投稿雛形カタログ

投稿本文は下記テンプレに従う。各 post 系スキルは「雛形は本カタログ参照」に統一する
(スキル内にテンプレを重複させない = ドリフト防止)。**post-x / post-x-batch / x-strategist は
テンプレ本文を自前で持たず、必ず本節を参照する** (過去に 4 箇所へドリフトした反省)。

### 2-0. X テンプレ機械カタログ (SSOT・template id)

X 投稿の「型」は台帳 `sns.x-catalog` (`data/sns/x-catalog.json`) の `templates` を単一ソースとする。各投稿は `template` id を
1 つ持ち、posts.json の `template` 列に**必ず記録する** (勝ちパターン分析 `analyze-x-winning-patterns.mjs` の前提)。
`packages/ops/src/sns/x-catalog.cjs` が台帳を読んで `getTemplates()` / `getImageKinds()` を返す。文言・画像割当を変えるときは
台帳だけを編集する。型の一覧は `node .claude/scripts/lib/x-catalog.cjs --json` で読む (この文書に写しを置かない)。

- `structure` = キャプションの型 (LLM がこの枠で文章を書く)
- `imageKind` = §2-9 の画像種 id (投稿添付画像)
- `charMax` = URL・改行を除く本文の上限文字数。これとは別に、X の重み付き文字数 ≤ 280 (日本語 1 字 2・URL 23・絵文字 2。`packages/ops/src/sns/x-weighted-length.cjs`) を lint が検査する。charMax を満たしても日本語が多いと X に弾かれるため (2026-09-23 に重み 284 で実際に弾かれた)
- `bestTime` = 推奨投稿時間帯 (scheduled_at 割付の既定。§2-8 の時間帯表と整合)

- ハッシュタグは全 template 共通で **3-5 個**。URL は 1 本のみ (§4 の UTM 規則)。
- `quote-rt` は瞬発系のため `/post-x-batch` の量産対象外 (find-quote-rt → publish-x で個別運用)。
- template id と 6 角度 (§2-8) の対応: `angle-conclusion≈shock` / `angle-number≈number` /
  `angle-rebuttal≈paradox` / `angle-reason≈question`。バッチは台帳の id を使う (6 角度は相性判定の語彙)。

### 2-1. X ランキング投稿

```
【都道府県ランキング】{テーマ}

🥇1位 {県} {値}{単位}
😱47位 {県} {値}{単位}

{1 行の気づき — 意外性・対比を効かせる}

詳しくは👇
{UTM付きURL}

#都道府県 #ランキング #{テーマ関連タグ}
```

- ハッシュタグは 3-5 個。47 県全データは載せない (X は瞬発力・詳細はサイトへ)
- URL は §4 の UTM 規則に従う

### 2-2. X 引用RT

- **対象判定**: トレンド入りの話題 / 72h 以内のツイート / 統計で補足できる話題。炎上系・政治系は避ける
- **本文**: テキストのみ。人の移動と駅の動画は §2-4 で撤去したので、引用 RT に動画を添付しない
- **型**: 引用元の主張を統計で肯定/否定/深掘りする 1-2 文 + UTM付きURL (任意)

### 2-3. Instagram カルーセル (6 枚構成)

| 枚 | 内容 |
|---|---|
| 1 | 表紙 (テーマ + フック。数字対比・意外性を大きく) |
| 2 | Top5 (棒 or カード) |
| 3 | コロプレス地図 (47 県の地理分布) |
| 4 | Bottom5 |
| 5 | 気づき解説 (なぜこの分布か) |
| 6 | 出典 + 「保存してね」CTA |

キャプション:
```
【都道府県ランキング】{テーマ}

1位: {県} {値}
47位: {県} {値}

{3-4 行の気づき}

保存して後で見返してね📌
プロフィールのリンクから全 47 県が見られます

#都道府県ランキング #{8-13 個のタグ}
```
- 2200 字以内。保存・いいね誘導を最優先。スライド最後に必ず保存 CTA

### 2-3b. Instagram 予想クイズ型カルーセル (5 枚・2026-09-23〜)

1位を予想させてから答え合わせする型。スワイプの理由 (答え) と保存の理由 (全47都道府県の表) を1本に持たせる。

| 枚 | 内容 | `slide` |
|---|---|---|
| 1 | 出題 + 選択肢 2〜4 (1位の県を必ず含める) | `question` |
| 2 | ヒント (候補を「?」で伏せたタイル地図。1位の順位は明かさない) | `hint` |
| 3 | 正解 (1位の値・2位との倍率・上位5・最下位との差) | `answer` |
| 4 | 全47都道府県の表 | `table` |
| 5 | コメント・保存・プロフィール導線 | `outro` |

- 生成は Remotion `RankingQuizInstagram-Carousel` (`apps/remotion/src/features/ranking-quiz-instagram/`)。
  入力はランキングの `meta` / `allEntries` と編集入力 `quiz` (`RankingQuizSpecSchema`)。**正解・順位・値・倍率は
  データから導出**し、選択肢やヒントがデータと矛盾する spec は描画を失敗させる (出題と答えが食い違う投稿を作らない)
- 題材は「1位が意外」な指標を選ぶ。総額指標で東京が当然1位になるもの、値の差がほぼ無い指標は使わない
- 家計調査など県庁所在市の値は `scopeNote` と `footnote` に「県庁所在市」を明記する
- 入力例: `apps/remotion/src/fixtures/ranking-quiz-sample.json` (焼酎消費支出額 2024年)。レンダ手順は `apps/remotion/README.md`
- **配信**: domain は `ranking-quiz` (同じ rankingKey を単枚画像で投稿済みでも、台帳の重複判定で記録が落ちないよう分ける)。
  R2 は `sns/ranking-quiz/<rankingKey>/instagram/` に `caption.txt` と `stills/slide-<n>-<slide>-1080x1350.png` を置き
  (`.local/r2` へレンダ → `push-exact-r2-assets.ts --prefix sns/ranking-quiz/<rankingKey> --extension png,txt`)、
  schedule JSON に carousel エントリを足すと IG cron が投稿する。slides は表示順・2〜10 枚で、1 枚でも R2 に無ければ
  コンテナを作る前に止まる。台帳には `post_type=carousel` で記録される

```json
{"date":"2026-09-28","time":"12:00","type":"carousel","domain":"ranking-quiz","content_key":"<rankingKey>",
 "slides":["slide-1-question-1080x1350.png","slide-2-hint-1080x1350.png","slide-3-answer-1080x1350.png",
           "slide-4-table-1080x1350.png","slide-5-outro-1080x1350.png"]}
```

### 2-3c. Instagram 曜日ローテーション (2026-09-28 週〜)

カルーセルは毎日 1 本、切り口を曜日で固定して回す。ランキング単体の画像 1 枚は出さない
(2026-07-12〜08-10 の 1 日 3 本実験でリーチ中央値 58・いいね 0 が 208 件中 163 件。本数では伸びなかった)。

| 曜日 | カルーセル | 生成 |
|---|---|---|
| 月・木 | 予想クイズ (§2-3b) | quiz props を人が書く (ヒント・選択肢) |
| 火・土 | 地域 (県の全国 1 位・47 位) | `build-ig-area-props.ts` が R2 `databook.json` を読み、Web と同じ `selectAreaHighlights` で選ぶ (area-databook-standards §2.1)。「強み・弱み」とは書かない |
| 水 | 相関 (2 指標の散布図) | `build-ig-correlation-props.ts`。人口の影響を除いた r も出し、因果は書かない |
| 金 | 県どうしの比較 | `CompareInstagram-Carousel` |
| 日 | 地図カード / テーマ (交互) | buzz-map / テーマ |

- リールは週 1 本 (§2-4)。ランキングのリールと年次推移 (バーチャートレース) を出す
- すべての項目に出典と年を載せる。家計調査は「県庁所在市の値」と明記する
- **判定 (2026-10-25)**: 4 週間の切り口別の保存数・リーチを `/update-sns-metrics` で比べる。
  カルーセル全体のリーチ中央値が単枚画像期の 58 を超えなければ、本数を週 3 本へ戻す

### 2-4. 動画は 2 種類だけ (2026-11-06 オーナー決定)

作る動画は**ランキングのリール** (`RankingInstagram-Reel`) と**バーチャートレース** (`BarChartRace-InstagramReel`) だけにする。
X にバーチャートレースを出すときは同じ縦型の構成を使い、最後の画面だけ X 向けの文言にする (`render-bar-chart-race.ts --platform x`。`variant: "x"`)。
実績 (`data/sns/metric-snapshots/` の投稿ごとの最新値): バーチャートレース 2 本の再生数の中央値 1,440。YouTube は 2026-12-03 に撤退し、YouTube 用の構成 (`RankingYouTube-Short`・`BarChartRace-YouTubeShort`) は削除した。
2026-12-28 のオーナー決定で、見せ方の違う動画と画像 (一覧は SNSコンテンツ設計「見せ方の違う動画の見本」) は**内部見本に限り**作れる (§0)。配信する動画の種類は採用が決まるまで上の 2 種類のまま。
内部比較（`/render-sns-stills`）は配信用の構成に登録せず、`.local/video-review/` で完結する。型の採用だけで配信可能にはならない。

予想クイズのリール、バズ地図の動画、人の移動と駅の動画は撤去した。予想クイズのカルーセル (§2-3b) とバズ地図の静止画は残す。動画を増やすときは、実績を示してから決める。
人の移動の動画の投稿 workflow (`migration-flow-{weekly,monthly,annual}.yml`) も 2026-11-14 のオーナー決定「一旦やめる」で削除した。再開するときは git の履歴 (削除したコミットの 1 つ前) から戻す。

- **15 字以内のフック**を冒頭に (予測 → 答え合わせ型)。例:「1 位は意外なあの県」
- 数字対比 × 意外性で 3-5 秒以内に引く。完視聴・保存を狙う

### 2-5. 6 角度フレーム (共通)

1 トレンド/1 metric から複数キャプションを作る際の切り口。IG は `/post-ig-6angles` が主力、X は手動時に利用可。

> **実測 (2026-09-23)**: X の 2026-07-11〜09-22 投稿 82 件で、型ごとの表示回数の中央値は 62〜88 に収まり、
> いいねは型を問わず 1 件あたり 0〜1 だった (`data/sns/metric-snapshots/2026-09-23/metrics.csv`)。
> 型のラベルを変えても本文が「1 位と最下位の数字」のままなら反応は変わらない。型は本文の中身
> (悩みへの答え・意外な 1 位・暮らしへの影響) が伴うときだけ使い、同じ指標を型違いで量産しない

| 角度 | 型 |
|---|---|
| 結論 | 「結論、{県} が {テーマ} で圧倒的」 |
| 理由 | 「なぜ {県} が 1 位か？ 理由は {構造}」 |
| 体験 | 「{県} 出身だけど、これは実感ある」 |
| 反論 | 「{通説} と思われがちだが、データは逆」 |
| 数字 | 「{倍率}倍差。1 位 {値} vs 47 位 {値}」 |
| ハウツー | 「{テーマ} で {県} を選ぶなら知っておくこと」 |

### 2-7. note 衛星記事

- 広い検索意図 (移住 / 年収 / 子育て 等) を外部で獲得し stats47 へ送客
- **題材は悩み起点と「県の暮らしを読む」型を優先する (2026-09-23)**。例: 悩み起点ブログの衛星記事、
  「○○県の家計は何にお金が偏っているか」シリーズ。単一ランキングの A シリーズは 1 位が東京都の指標を
  生成段階で止める (`post-note-ranking` の `PREDICTABLE_LEADER`)。2026-09-06 公開分の多くが「1 位は東京都」で、
  人口・経済規模がそのまま出る予想どおりの記事になっていたため
- 本文中 2-4 箇所で stats47 リンク (§4 の通り note は素の URL)
- 全文重複禁止。**投稿頻度の上限は撤廃 (2026-08-03 オーナー判断)** — 完成済み下書きは溜めずに投稿してよい。
  ただし note.com の spam 検知を避けるため、**同一セッションでの大量連続投稿は間隔を空ける**
  (旧「月 1-2 本」は spam 回避目的の保守値だった。上限撤廃後も「一気に数十本」は分散させる)。

### 2-7b. note 有料記事 (統計データ商品) の無料部分 — 着地契約 (2026-09-20)

`d-kakei-category-dataset` (¥2,980) が公開 2 週で PV 2・売上 0 だった原因は「無料部分に買う判断材料が無い」こと。
統計データを売る有料記事 (vertical `stats47-note`・講座マガジン以外) は、**購入前に読める無料部分**に次の 4 点を必ず置く。
機械検査は `audit-note-circulation.mjs` の `paid_*` (週次レビューの `npm run weekly:audits` の note-circulation で gate、¥1,000 以上は error)。

| 要素 | 置き方 | 検査 |
|---|---|---|
| 出典 | 統計局の記載形式「出典：総務省統計局「◯◯調査」（URL）を加工して作成」を無料側に書く。有料側だけに置かない (無料部分の数値も加工値なので利用規約上の記載義務は無料側に生じる) | `paid_free_missing_source` (価格を問わず error) |
| 対象読者・わかること | 「こんな人のためのデータです」「このデータでわかること」を見出し付きで各 3 点以上 | `paid_free_missing_intro` |
| サンプル画像 | 添付ファイルの先頭行や集計図を実データから生成した画像で見せる (手書きしない。kakei は `build-kakei-dataset-sample-images.mjs`)。データ商品 (vertical `product-sales`) の見本は型の台帳の型で描き、記事の `figure-specs.json` に型を残す (`render-product-figures.ts`。2026-11-10) | `paid_free_missing_image` / `product-untyped` |
| 流入導線 | 同マガジンの無料記事の末尾カード (記事台帳 `data/note/articles.json` で同じ無料マガジンに属する有料記事から `update-published-navigation.mjs` が導出) と note マガジン所属で、他記事からのリンクを 1 本以上持つ | `paid_no_inbound_note_link` |

**既存の有料記事へ後から足すときは editor を使わない。** `patch-note-paid-landing.mjs` が公開版の本文 HTML を所有者 API から取り、
無料部分だけを組み直して PUT に差し込む (添付 figure と有料本文は温存、画像は presigned S3 post で API アップロード)。
記事ごとの文言は `data/note/paid-landing/<key>.json` (spec。形の契約は `data/note/paid-landing.schema.json`) に置き、spec の数値が本文に無ければ止まる。

```bash
node .claude/scripts/note/build-csv-sample-image.mjs --csv <analysis.csv> --out .local/paid-landing/<key>/sample-analysis.svg --rows 6 [--expand-json values --keys a,b]
node .claude/scripts/note/patch-note-paid-landing.mjs --slug <key>            # dry-run
node .claude/scripts/note/patch-note-paid-landing.mjs --all --commit          # spec を持つ全記事を更新 + live 検証
```

添付を再アップロードする editor 経路 (`publish-kakei-paid-update.sh`) は本文全体を作り直すときだけ使う。note の
**添付アップロード 1 日 10 回**制限に掛かるので dry run を繰り返さず、ゲートをスクリプト内に置いて 1 回で通す。

### 2-8. 角度 × カテゴリ相性表 (SSOT・旧 post-x-6angles/reference から吸収)

ランキングの categoryKey (17 軸) ごとに、どの切り口が効くかの早見表。正本は台帳 `sns.x-catalog` の `affinity`
(キーはカテゴリマスタの key) で、`select-candidates.cjs` が `packages/ops/src/sns/x-catalog.cjs` の `getAffinity()` 経由で読み、
§2-0 の template を割り付ける。
`◎`=高相性 (ファーストピック) / `○`=第二候補 / `△`=弱い / `—`=不適。6 切り口 (結論/理由/体験/反論/数字/ハウツー)
は §2-0 の template と対応する (結論≈shock, 理由≈question, 反論≈paradox, 数字≈number, 体験≈angle-experience,
ハウツー≈angle-howto)。

- ranking_key の特徴による微調整: 格差 2 倍以上→数字 ◎ 必須 / 通説と逆の順位→反論優先 /
  生活直結→体験優先 / 政策含意→ハウツー / 「なぜ」が生じやすい→理由優先。
- 文例集は旧 `post-x-6angles/reference/angle-templates.md` を相性表の下位資料として保持しない
  (LLM が §2-0 structure + §2-8 相性 + 勝ちパターンから執筆する)。

### 2-9. X 画像カタログ (SSOT・添付画像の種類)

X 投稿に添付できる画像種の正本は台帳 `sns.x-catalog` の `imageKinds` (id・size・generator・outPath・note)。
`packages/ops/src/sns/x-catalog.cjs` の `getImageKinds()` が読み、§2-0 の `imageKind` がこの id を指す。**出力パスは publish-x が読む
`.local/r2/sns/<domain>/<key>/x/stills/` に統一**する (旧 quick-still の `.local/sns-quick/` は使わない)。

- **量産の既定は `ranking-card`** (quick-still.ts で決定的・数秒生成)。tile-map/scatter/compare は
  Remotion レンダが要るため瞬発量産には重い (バッチは ranking-card を主軸に、多様性のため一部 tile-map)。
- **Geoは一般量産の対象外**。`domain=geo`は`/operate-geo-content`だけで生成し、ranking-card/tile-mapを
  流用しない。キューの構成 (baseline は全体の 2 割まで・cross-analysis が主役) は `x-strategist` が組むときに確かめる (旧 M1 の 15 件の機械検証は外した)。
- SVG→PNG 変換は `packages/ops/src/media/svg-to-png.cjs` に一本化 (sharp 失敗時は exit≠0 で確実化)。

### 2-9a. SNS画像の構図提案と実データ制作 (2026-10-11 オーナー指定)

X / Threads / Instagram の画像を新規提案するときは、題材に適した**構図の異なる3案**を提示する。
配色・背景・見出しだけの変更は別の構図に数えず、比較する対象、情報の並べ方、読者が読み取れることを変える。
選定済みの型を使う単発制作・量産は、その型で実行する。下表の4型を優先候補とし、
地図・散布図・クイズなどの既存型もデータと問いに合わせて選ぶ。

| 制作型 | 向いている題材・構図 | データ上の条件 |
|---|---|---|
| 家計レシート | 支出の内訳を明細、総額を合計欄に置く。家計・費目比較を身近に読む | 同一調査・地域・期間・世帯区分の値を使う。費目の重複を避け、公表総額と内訳合計の差は値を改変せず注記する。抜粋なら「掲載費目の小計」とする |
| 県の図鑑カード | 県名・正確な県シルエット・異なる側面の代表指標を一枚にまとめる | 各指標に単位と対象年を併記する。県全域と県庁所在市の値を区別し、年の異なる数値を同年の姿として扱わない |
| 順位の乗り換え図 | 同じ指標の2時点を線で結び、順位の変化を読む | 比較母集団・指標定義・単位・順位方向を揃える。同順位は元の規則を保つ。一部地域を抜粋しても元の母集団の順位を維持し、対象数と抜粋を明記する |

| タイル地図・長期変化 | 47県を同じ大きさのタイルに置き、2時点の増減率を表示 | 人口・総世帯数・出生数の検証済み契約を使う。始年・終年の47県、単位・定義を固定。始年0や欠測を推測で埋めない。割合指標の差は別途ポイント差を設計する |

**2026-10-12 オーナー決定**: 上位・下位5県だけのチャートを今後の生成から外す。単年は全47県タイル、長期は `tile-change` を使う。予約分は本文・日時・IDを保って画像を差し替え、公開済み投稿と素材は残す。旧 `columns` 指定も全47県へ解決する。旧コンポジションは過去画像の再現用途のみ。

実データで制作するときは、次を共通の完了条件とする。

1. **接地**: git TS の指標定義・出典と R2 の観測値 / snapshot を読む。値・年・単位・地域を照合し、
   架空値を実データへ混ぜない。構図だけの仮データ見本は画像内に「架空データ」と明記する。
2. **画像単体で意味を通す**: 出典名、対象年 / 期間、単位、対象地域、必要な母集団・世帯区分を画像内に載せる。
   年間額・月平均・特定月の平均を区別する。家計調査の県庁所在市の値は市名で表示し、
   県全域の値としない。名目支出額の変化を購入量や物価の変化と言い換えない。
3. **描画**: 数値・文字・チャート・地図は Remotion 等の決定的 renderer で生成する。
   県シルエットは既存の境界データを使う。色・書体・発行元表現は
   [OGP画像規約のブランド表現ゲート](ogp-image-standards.md#ブランド表現の共通ゲート)に従う。
4. **照合・目視**: 集計と順位を確認し、実寸と縮小表示で文字欠け・重なり・出典の可読性を確認する。
   入力の出典 URL / R2 key、取得時点、計算・抜粋条件、入力と出力の SHA-256 を制作物の manifest に残す。
   観測値の保存先は既存の R2 契約に従い、試作の手編集 JSON を新しい SSOT にしない。
5. **見せる**: 3型の比較試作は 1080×1350px の PNG を基準にし、完成画像をチャット内で見せる。
   配信用は媒体ごとの既存寸法・安全域へ再構成する。Instagram は §2-3c のカルーセル構成に組み込む。

4型は §2-0 / §2-9 に登録済み。`render-data-card.ts` で git定義とR2のrecipe・単位・47地域・順位を検査し、
画像・props・入力/出力SHA付きmanifest・X下書き受け渡しJSONを生成する。手順は `/render-sns-stills`。
X新規バッチの企画では4型を候補へ含め、対応する題材があれば採用する。単一指標の候補選定だけでは
家計の10費目や県の4指標を決められないため、県・品目・年を決めて専用CLIへ渡す。
Instagramは同じ入力から表紙・データ本体・出典/案内の3枚を生成する。ThreadsにはX用PNGを使用できる。
投稿頻度・予約・承認は既存規約に従う。画像の多様化による効果は未検証として、
投稿後の保存・返信・リンククリック等を既存型と比較して判断する。

### 2-10. カタログ改訂手順 (人間承認ゲート)

§2-0 / §2-8 / §2-9 / §1 quota の改訂は**実測と競合観測に基づく**こと (`evidence-based-judgment.md`)。

1. `analyze-x-winning-patterns.mjs` の月次レポート
   (`data/sns/x-winning-pattern-reports/<date>-winning-patterns.md`) か
   `/competitor-scan` の月次レビューを起点にする (思いつきで変えない)。
2. x-strategist が「どの行をどう変えるか」の diff を提案として提示する。
3. **人間が承認してから**台帳 `sns.x-catalog` (`data/sns/x-catalog.json`) を編集する。編集後は
   `node .claude/scripts/lib/x-catalog.cjs --check` と `npm run check-datasets` を通す。

---

## 3. 投稿台帳 (posts.json への記録は必須)

内部比較の企画・入力版と各媒体の投稿IDの関係は [表現比較台帳](../../data/sns/experiments.json) に置く。停止中に比較用の投稿行や仮IDを作らない。

全チャネルの投稿は `data/sns/posts.json` に記録する。**これが投稿履歴の SSOT** (完全DBレス。
永続 D1 は使わない)。

- 書込口は `sns-posts-store.cjs` / `/mark-sns-posted` のみ。直接 JSON を手編集しない
- **IG の cron 投稿は `.claude/scripts/instagram/record-posted.cjs` が記録する** (内部で store を呼ぶ)。
  `ig-posted-log.jsonl` は同日多重投稿の防止だけが役割で **SSOT ではない**。両方を同じ commit で
  更新すること — 台帳を落とすと投稿が `/update-sns-metrics` の対象外になり実績が計測できなくなる
  (2026-05-18〜08-03 に 94 件がこの状態で滞留した。ドリフト検知は `record-posted.cjs --check`)
- レコードは snake_case: `id / platform / post_type / domain / content_key / caption / post_url /
  quote_url / media_path / status / scheduled_at / posted_at / impressions / likes / reposts /
  replies / bookmarks / metrics_updated_at / template / metric_keys / parent_post_id / source_timecode /
  survey_ids / provenance_urls / ...`
- `parent_post_id` / `source_timecode` と `platform=youtube` の行は、撤退前 (〜2026-12-03) の履歴行だけが持つ。新規行では使わない (例外は §0 の1432 だけ)。
  使用した調査と出典は全行で `survey_ids` / `provenance_urls` を引き継ぐ
- メトリクスは投稿後に `/update-sns-metrics` が UPDATE。時系列 snapshot は
  `data/sns/metric-snapshots/` が SSOT

### 3-1. 1 投稿 = 1 id から全部たどる (2026-10-09 オーナー決定)

`posts.json` の整数 `id` が唯一の投稿 ID。id は**予約・下書きを作った時点**で決め (X/Threads は下書き登録、
Instagram は予約表のエントリを `register-ig-schedule.cjs` で登録して `post_id` を書き戻す)、投稿後に別 id を作らない。
形の契約は `data/sns/posts.schema.json`、検査は `npm run sns:trace:check` (PR CI blocking・`--verify-drive` は Mac で Drive 実体の sha256 照合)。

| たどる先 | 置き場 |
|---|---|
| 台本 | 短文・カルーセル = 行の `caption`。長尺 (撤退前の YouTube 履歴行と §0 の1432) = `script_path` → `data/sns/scripts/<id>.json` (`scripts.schema.json`) |
| 状態 | `status` (draft / scheduled / posted / deleted。store が語彙外を拒否) |
| 承認 | `approval` = `{state: pending/approved/rejected/unrecorded, by, at, via, note}` |
| 外部 ID | `store.externalIdOf(row)` が `post_url` から導出。導出できない Instagram の media_id だけ `external_id` に保存 |
| 素材 | `assets[]` = `{role, order, state: archived/missing, drive_path, sha256, bytes, mime, source, reason}`。画像実体はprivate R2 `sns-assets/<platform>/<id>/<role>-<order>/<sha>.*`。旧画像と動画はGoogle Drive `stats47/SNS素材/` |
| 観測値 | 最新値は行の `impressions` 等。時系列は `metric-snapshots` を `sns_post_id = id` で引く (Instagram は週次 CI の `link-ig-media.cjs` が media_id で結ぶ) |
| 確認画面 | 管理画面 `http://127.0.0.1:4747/channel/<id>` (読み取り専用) |

- **新規投稿は承認必須**。承認は `node .claude/scripts/sns/approve-posts.cjs --list` で一覧し、オーナーの指示で
  `--ids` / `--schedule instagram-wNN` / `--content-key` を記録する (承認できるのは draft だけ)。予約・投稿の道具
  (`publish-x --from-queue` / `publish-threads` / IG cron `post-from-schedule.cjs`) は承認済みの行だけを外へ出し、
  IG cron は投稿時刻の来たエントリが承認待ち・未登録なら exit 3 で止まる。直接指定の `publish-x` / `post-instagram` は
  `--approve` を承認の明示として台帳に記録する。`scheduled → posted` (実際に出たことの記録) は止めない。
  2026-10-10 より前に作られた行は承認の記録が無いので `unrecorded` (approved に読み替えない)。
- **画像はprivate R2が正本、動画はDriveが正本** (2026-10-16 オーナー指示)。新規画像は `assets[].r2` にbucket/key、sha256/bytes/mimeを記録する。旧Drive画像は一致を照合してから移行し、未移行を隠さない。DriveのfileId・URL・端末マウント先は台帳に書かない。実装・移行・確認は `apps/admin/README.md`「記事・画像の改善管理」。
  `archive-sns-assets.mjs` が取得元 (`media_path` → IG 予約表の slides と R2 命名規約 → `.local/r2`) から複製し、読み戻して
  sha256 を照合する。`publish-x` / `publish-threads` (`--sync-ledger` を含む) / `post-instagram` は予約・投稿後に自動で呼ぶ。
  CI 投稿の Instagram は `/sns-weekly-plan` で Mac から `--since` 実行する。取得元が消えた素材は `state: "missing"` と理由を残す。
- 過去分の補完は `backfill-post-trace.mjs` (2026-10-09 実行済み)。YouTube は撤退したため、URL の無い YouTube の履歴行は補完しない

---

## 4. UTM 規則 (旧 generate-utm-url を吸収)

SNS 投稿の stats47.jp リンクには UTM を付ける。note は付けない (素の URL)。

> **★生成の単一実装 = `packages/ops/src/sns/sns-utm.cjs`** (2026-07-17 一本化)。post-x-batch の
> register-drafts / buzz-map (`lib/buzz-map-utm-core.mjs` は薄い adapter) ともこれに委譲する。
> UTM 形式を変えるときはこのファイル 1 箇所。buzz-map は `utm_campaign=buzz-map-<ideaId>` /
> `utm_content=<variant>`。**canonical URL (catalog/spec/sitemap) に UTM を混入させない**。

### ベース URL

| ドメイン | URL |
|---|---|
| ranking | `https://stats47.jp/ranking/<rankingKey>` |
| compare | `https://stats47.jp/compare?areas=<areaA>,<areaB>&cat=<categoryKey>` |
| correlation | `https://stats47.jp/correlation?x=<keyX>&y=<keyY>` |
| geo | `https://stats47.jp/geo/<analysisSlug>`（複数分析の統合は`/geo`） |
| theme | `https://stats47.jp/themes/<themeKey>` |
| area | `https://stats47.jp/areas/<areaCode>` |

### パラメータ

| パラメータ | 値 |
|---|---|
| `utm_source` | `x` / `instagram` / `threads` |
| `utm_medium` | `social` |
| `utm_campaign` | ranking: `<rankingKey>` / compare: `compare-<areaA>-vs-<areaB>` / correlation: `correlation-<keyX>--<keyY>` / geo: `<analysis contentId>` / theme: `theme-<themeKey>` / area: `area-<areaCode>` |
| `utm_content` | `<template>` (例: `shock`, `paradox`) |

例:
```
https://stats47.jp/ranking/taxable-income-per-capita?utm_source=x&utm_medium=social&utm_campaign=taxable-income-per-capita&utm_content=shock
```

note の例 (UTM なし):
```
https://stats47.jp/ranking/taxable-income-per-capita
```

---

## 5. パイプライン (チャネルごとに 1 本の線で辿る)

| チャネル | 企画 | 生成 | 投稿 | 計測 |
|---|---|---|---|---|
| **X (量産)** | `post-x-batch` (候補選定→画像→執筆→lint→draft 登録) → `approve-posts.cjs` (オーナー承認) | quick-still (ranking-card) | `publish-x --from-queue` (ローカル・承認済みだけ) → `mark-sns-posted` | `update-sns-metrics` → `analyze-x-winning-patterns` |
| **X (瞬発)** | `find-quote-rt` / `react-to-news` | (キャプション) | `publish-x` → `mark-sns-posted` | `update-sns-metrics` |
| **X (Geo地域分析)** | `operate-geo-content` (問い・layer・operation・role契約) | `GeoX-InsightCard` → PNG/source SHA監査 → draft同期 | ユーザー明示時だけagentが`publish-x` | `update-sns-metrics` + Geo landing events |
| **IG** | `generate-instagram-schedule` (+ `post-ig-6angles`) → `register-ig-schedule.cjs` (台帳登録) → `approve-posts.cjs --schedule` | `render-sns-stills` | `post-instagram` (GHA cron・承認済みだけ) → `record-posted.cjs` | `update-sns-metrics` |
| **buzz-map (X/IG 横断)** | curated catalog (`build-buzz-map-catalog.ts --next`・正典 `buzz-map-standards.md` §4-5) | agentが`prepare-buzz-map-batch.ts` (landing contract+isPostable→R2→draft)を実行。adminは閲覧のみ | 既存 guarded flow (`publish-x` / IG cron — draft からの昇格は人間判断) | `buzz-map-attribution.mjs` (campaign 別) → score 還流 |

- **buzz-map の deep-click 計測は要ユーザー操作 (GA4 custom dimension)**: `buzz-map-attribution.mjs` は
  session KPI (landing session / engagement / SNS CTR は attribution=direct のみ) を campaign 別に取得するが、
  **CTA 深掘り (cta_click の `content_id`/`target_type`) は GA4 管理画面でカスタムディメンション (イベントスコープ) を
  登録するまで取れない** (affiliate §6 と同手順)。未登録の間は session KPI のみで degrade (異常終了しない)。
- **X 量産のライフサイクル**: `/post-x-batch` が posts.json に `status=draft` (`template`/`scheduled_at` 付き) で
  N 本積む → ローカルで `publish-x --from-queue` が `check-x-post-budget.cjs` ガードを通して予約 → `status=scheduled` →
  投稿時刻経過で `mark-sns-posted` が `posted` へ昇格。**template を必ず記録** (勝ちパターン分析の前提)。
- **Remotion レンダ入口の正典**: 静止画/動画 = `render-sns-stills`、BCR = `bar-chart-race`、
  日本地図×統計のバズカード = `buzz-map` (型A〜E: 二値/時系列/点/線ネットワーク/合成。型一覧・仕様の正典は
  `.claude/rules/buzz-map-standards.md` §1。IG 配信は `instagram/stills/slide-1-cover-1080x1350.png`+`reel.mp4`+
  `caption.txt` を R2 push → posts.json draft `template=buzzmap-<型>`)、`preview-remotion` はプレビュー専用 (レンダしない)
- 週次運用は `/sns-weekly-plan` が上記を 1 コマンドで束ねる
- 競合の定点観測は `/competitor-scan` (月次)。示唆は §2-10 の承認ゲート経由でカタログへ反映

---

## 5.5 統合メディアコンソール (`/admin-console`) と R2 素材保持ポリシー

素材・caption・投稿状態・メトリクス・Geo分析契約は
**ローカル統合メディアコンソール** (`npm run admin` → http://127.0.0.1:4747/) で読み取れる。
コンソールはSNS下書き本文の編集・保存に対応する (2026-10-11 オーナー指示)。操作契約は `apps/admin/README.md`「SNSのID台帳」「安全ガード」。
draft登録・予約・即時投稿・dry-run・レンダ・R2 push・再生成はowner agent/skillが担う
(skill `.agents/skills/management/admin-console/SKILL.md`、実装 `apps/admin/` — 独立 Next.js App Router アプリ、
localhost 専用・127.0.0.1 bind 固定。2026-07-16 に旧 node:http 実装から完全移管、`sns:gallery` alias 廃止)。
note・Kindle の制作・公開状態と台帳の整合の監査は `/channel/status`、参考文献からサイト・ブログ・note・Kindleへの展開状況は
`/data/references`、X / Instagramの投稿確認は `/channel/{x,instagram}` または共通 `/channel`、Geo契約は`/site/geo`、OGP/リンクカード/note カバー・
記事内画像/動画 master とブログ SVG カタログは `/channel/image-library` (SVG は `?format=svg`)、**経営状況 (今週の判断の要約・週次メトリクス) は `/strategy/status`**、
進捗キューは `/site/queues`、Geo契約の明細は `/site/geo` で横断閲覧する
(画像資産の列挙 collector は CI 静的ギャラリー `build-image-gallery.mjs` と `packages/ops/src/media/gallery-collectors.mjs` を共用。
現況 collector は `apps/admin/lib/server/dashboard.ts`、state/md を読み取り専用ミラーでライブ読み)。

- **管理画面からは投稿しない**: 下書き本文保存を除くposts.jsonへの書込、投稿、予約、素材生成はowner agent/skillが行う。
  APIは原則GET、例外は下書き本文PATCHだけ。§1の残枠は表示し、enforceは投稿agentが担う
- **コンテンツ運用画面は派生 read model**: `/channel/status` と `/channel` はposts.json、note 記事台帳 (`data/note/articles.json`) + R2本文、Kindle
  book-catalog/manuscripts + kdp-listingsをライブ突合する。`/data/references`は解決済み参考文献inventoryを
  metric / area単位へ重複排除し、各コンテンツSSOTの実在証跡と突合する。統合用の別SSOTや永続DBを作らない。
  `npm run audit:content-operations` をPRでblocking実行し、個別制作物をTODOカードへ複製しない
  (`K-Sx-xx` / `NOTE-ARTICLE-*` / `SNS-POST-*` 等の個別カードは監査error)。backlogには
  システム不具合・自動化・チャネル横断の意思決定だけを置く
- **draft レコード運用**: 未投稿素材はagentがstore経由で`status=draft`として登録する (新 manifest は作らない)。
  管理画面は未登録素材や不整合を表示するだけで回収処理を実行しない
- **IG予約**: schedule JSON + posts.jsonの更新はinstagram-strategist側で実行する。
  管理画面は`GET /api/ig-consistency`で不整合だけを表示する
- **IG cron の schedule ファイルは自動選択** (2026-07-07〜): `post-from-schedule.cjs` は
  `instagram-w*-schedule.json` を全走査して前日・当日のエントリを集める。
  旧実装は特定週固定で更新忘れ→ cron 空振り事故が実発生 (w20 期間に w19 を読み続け 1 ヶ月未投稿)
- **前日の未投稿も拾う** (2026-09-24〜): GitHub Actions の夜枠 cron (19:03 予定) は実測で 22:30〜翌 01:24 に
  発火し、日付をまたぐと当日分しか見ない実装では前日 19:00 枠が消えていた (2026-09 の 3 週で 3 回)。
  拾うのは前日まで。posted-log の日付はスクリプトが出す `POST_DATE` (エントリの予約日) で記録し、
  実行日で記録しない (実行日だと繰り越し分を次の実行が再投稿する)

### R2 素材保持ポリシー (コスト対策)

**投稿済み (posted) の派生 SNS 動画 (.mp4) は投稿後 30 日で R2 から自動削除する**
(`cleanup-posted-sns-videos.ts` + `.github/workflows/cleanup-r2-sns-videos.yml` weekly)。

- サムネイル (.png) / caption.txt / posts.json の投稿記録・メトリクスは**永続**
- **台帳の `assets[]` に Drive へ保全済みの動画 (role=video, state=archived) が無い content_key の mp4 は削除しない** (§3-1。2026-10-09〜)
- draft / scheduled が残る content_key の素材は削除しない (再投稿予定を守る)
- 削除済み動画を再投稿したい場合は **Remotion で再レンダー**する (素材は再生成可能な派生物)
- 背景: R2 は無料枠 10GB を超過し課金中 (2026-07 時点 20.65GB)。動画の無制限保持は肥大の主因になる

## 5.6 予約中の投稿画像の週次確認 (2026-09-23〜)

次の 8 日間に予約・下書きがある X / Threads / Instagram 投稿の画像と本文を、`scripts/scheduled/sns-image-review.sh` →
`.claude/scripts/sns/review-sns-images.ts` が確認する。2026-12-03 に SNS を投稿方針の整理まで止めたので、Mac の日次タスクの配線から外した
(Threads の補充・X の公開済み確認も同じ。再開するときは `packages/ops/src/daily-task/daily-task.mjs` の朝の枠へ戻す)。
**CI でなく Mac で動かすのは、X / Threads の画像をこの Mac で作り `.local/r2/sns/` から上げるため**
(作業コピーは 30 日で消える。正本は private R2 の `sns-assets/` で、確認ジョブと `publish-x` / `publish-threads` はローカルに無ければそこから照合つきで戻す。2026-11-08)。

1. 機械検査: 画像の欠落・Instagram 画像が 1080x1350 か・本文の長さ (X は重み付き 280、Threads 500 字、Instagram 2200 字)
2. Claude (sonnet・`Read`/`Glob` だけ) が `.claude/prompts/local/sns-image-review.md` に沿って画像と本文を見て、
   文字の切れ・画像と本文の数値や県名の食い違い・誤字・注記漏れを構造化出力で返す。見せていない投稿を指す指摘は捨てる
3. 結果を `.local/sns-review/latest.{json,md}` に置き (git・R2 は触らない)、`sns-review-alert` Issue を作成・更新し、
   指摘が無くなれば閉じる。macOS の通知も出す

リール (動画) は画像確認の対象外として報告に件数を出す。
**初回 (2026-09-23) で見つかった実例**: 地域・比較・相関カルーセルの白抜き見出しで「何」「稿」「字」などの内側が埋まり
別の字に見えていた。原因は見出し書体 Dela Gothic One の字形そのもの (400 の単一ウェイトでも字面が極端に詰まる)。
疑似太字を止めた `IG_HEADLINE_STYLE` の修正後も同じ形で描かれることを 2026-09-24 に実測し (Google Fonts 単体の描画と一致)、
見出しを **M PLUS 1p 900** (実ウェイト) に替えて予約中の全カルーセルを再レンダー・R2 差し替えした。
**見出し書体を選ぶときは、画数の多い漢字 (何・稿・徴・係) を実寸で描いて内側が抜けるかを確かめる。
テンプレートを直したら予約中の素材も再レンダーする。**
手動実行: `npx tsx .claude/scripts/sns/review-sns-images.ts [--days 8] [--no-agent] [--issue]`。

---

## 6. 関連

- 人間向け戦略: `docs/10_SNS戦略/01_SNSコンテンツ設計.md` / `05_SNSプロフィール.md`
- 投稿台帳ストア: `packages/ops/src/sns/sns-posts-store.cjs`
- **X 量産カタログ API**: `packages/ops/src/sns/x-catalog.cjs` (台帳 `sns.x-catalog` の quota / templates / affinity / imageKinds を読む)
- **X 量産スキル**: `.claude/skills/sns/post-x-batch/` (候補選定 `select-candidates.cjs` / lint `lint-x-captions.cjs` / 登録 `register-drafts.cjs`)
- **X 頻度ガード**: `packages/ops/src/sns/check-x-post-budget.cjs`
- **X 勝ちパターン**: `.claude/scripts/sns/analyze-x-winning-patterns.mjs` → `data/sns/x-winning-patterns.json`
- **X 画像最短経路**: `.claude/scripts/sns/quick-still.ts` / SVG→PNG `packages/ops/src/media/svg-to-png.cjs`
- **バズ地図カード (日本地図×統計)**: 規約 `.claude/rules/buzz-map-standards.md` / スキル `.claude/skills/sns/buzz-map/SKILL.md` / Remotion feature `apps/remotion/src/features/buzz-map/` (owner: sns-renderer、co: X配信=x-strategist / IG配信=instagram-strategist / 地理データ=gis-curator)
- メトリクス時系列: `data/sns/metric-snapshots/`
- agent 責務: `.claude/agents/README.md` (Tier 4 SNS) / X オーナー `.claude/agents/x-strategist.md`
- 収益化での SNS 位置づけ: `docs/00_プロジェクト管理/02_事業戦略.md` §6
- 競合 memory: `project_competitor_riskmap_jp` / `feedback_sns_competitor_search` / `project_competitor_indicator_benchmark`
- SNS 10K ロードマップ memory: `project_sns_10k_roadmap`
