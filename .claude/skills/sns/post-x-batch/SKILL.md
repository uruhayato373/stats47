---
name: post-x-batch
domain: channel
description: X (Twitter) ランキング定型投稿を N 本まとめて生成し posts.json に draft 登録する量産スキル。Use when user says "X量産", "X投稿まとめて", "X週次バッチ", "post-x-batch". 候補選定→画像→キャプション執筆→lint→draft登録の5フェーズ。投稿はしない (publish-x --from-queue が消化)。
disable-model-invocation: true
primary_agent: x-strategist
---

実行前に [配信の停止・再開条件と個別承認（§0・§3）](../../../rules/sns-content-standards.md) を確認する。

**4 型の宣言 (必須)**: 作る前に参照型・教科書型・論文型・ノウハウ型のどれか 1 つを決める。型は `data/content/content-types.json` で決まり、`npm run content-types:check` が通らなければ `assignments` に理由つきで足す。正典 `.claude/rules/content-type-standards.md`。

# post-x-batch — X 定型投稿の量産 (候補選定 → 画像 → 執筆 → lint → draft 登録)

1 コマンドで N 本のランキング定型投稿を生成し、`posts.json` に `status=draft` (`template` /
`scheduled_at` 付き) で積む。**このスキルは投稿しない** — 投稿は別途ローカルで
`publish-x --from-queue` が消化する (クラウド生成 → ローカル投稿の受け渡しは posts.json のみ)。

> **型・画像・頻度の値の正本は台帳 `sns.x-catalog`** (`data/sns/x-catalog.json` の quota / templates / affinity / imageKinds)。
> 項目の意味と改訂の手順は `.claude/rules/sns-content-standards.md` (§1 / §2-0 / §2-8 / §2-9 / §2-10)。本スキルはテンプレ本文を
> 持たず、台帳を `packages/ops/src/sns/x-catalog.cjs` 経由で読む (一覧は `node .claude/scripts/lib/x-catalog.cjs --json`)。

## 引数

| 引数 | 既定 | 説明 |
|---|---|---|
| `--count N` | §1 `X_WEEKLY_TARGET_MAX` | 生成する本数。週次目安は §1 `X_WEEKLY_TARGET_MIN..MAX` (2026-09-23 夕方から 21。正本は台帳 `data/sns/x-catalog.json` の `quota`) |
| `--start YYYY-MM-DD` | 翌日 (JST) | 予約割付の開始日。省略時は翌日から |
| `--rebuild-index` | off | metric 索引を作り直す (metric 追加後) |

## 実行環境

- **フェーズ ①②③④⑤ (生成〜draft 登録) はクラウド可**。R2 公開 URL を読むだけで完結する。
- **投稿 (publish-x --from-queue) はローカル専用** (Playwright headless:false)。本スキルの範囲外。

## 5 フェーズ (フェーズ間の分担: ①②④⑤=決定的スクリプト / ③=LLM 執筆のみ)

### ① 候補選定 (決定的)

```bash
node .claude/skills/sns/post-x-batch/scripts/select-candidates.cjs --count <N> [--start YYYY-MM-DD]
# → .local/r2/sns/_queue/candidates.json
```

- 冒頭で `x-catalog.selfCheck()` が走り、台帳 `sns.x-catalog` の形の崩れ・テンプレが指す画像種の欠落を検出する (失敗で停止)。
- 公開済み ranking キー ∩ metric 索引を母集団に、季節性 (当月テーマ語)・category ローテ・
  dedup (同 key 30日 / 同 key×template 90日) で決定的にスコア → 上位 N 件を選定。
- 各候補に §2-8 相性表で `template` (§2-0) を割付、§1 quota (1 日上限) を守って `scheduledAt` を割付。
- 出力の各要素: `{ key, domain, category, title, readerLabel, hook, unit, template, imageKind, scheduledAt, structure, charMax }`。
  **キャプションは無い** (③で書く)。
- `readerLabel` は読者向けの平易な呼び方、`hook` はサイトが同じ指標に使っている問いかけ
  (正典は metric config の導出規則。`build-discovery-index.ts` が解決する)。
  **指標の呼び方はこの 2 つを使い、`title` の調査名をそのまま本文に書かない**。

### 新4型の候補追加

新規バッチではSNS規約§2-9aの家計レシート・県の図鑑・順位の乗り換え図を候補に含める。
題材が合えば `/render-sns-stills` の `render-data-card.ts` を使い、生成された `x/draft.json` を③の入力へ加える。
この4型は県・複数費目・2時点を必要とするため、①の単一指標スコアによる自動割当とは別に対象を決める。
追加分も本数枠・既存投稿との重複・予約日時を検査し、同じ③④⑤で登録する。
`domain` / `mediaPath` / `canonicalUrl` / `campaign` / `metricKeys` は維持する（県のカードをランキングURLへ送らない）。
4型の画像は専用CLIで生成済みのPNGを使用し、欠落時は同じ型を再生成する。

### 教材 (参考文献) の企画の候補追加

`npm run reference:expansion -- pending --channel x` の未着手の企画も候補に加える (書籍の問いを X の 1 投稿で答えられるものだけ)。
同じ指標の投稿が既にあり問いも同じなら `record --status done --target sns:<投稿ID>`、投稿にしたら登録後の投稿 ID で `done`
(予約・下書きの段階は `planned`)、X に向かないなら `declined --reason` を記録する。正典 `.claude/rules/reference-source-standards.md` §5「分析企画の展開」。

### ② 画像バッチ (決定的)

各候補の `imageKind` に応じて画像を生成する。**既定 `ranking-card` は quick-still で数秒生成**:

```bash
# candidates.json の key ごとに (ranking-card):
node -e 'const c=require("./.local/r2/sns/_queue/candidates.json"); c.filter(x=>x.imageKind==="ranking-card").forEach(x=>console.log(x.key))' \
  | while read k; do npx tsx .claude/scripts/sns/quick-still.ts --key "$k"; done
```

- 出力は §2-9 の outPath (`.local/r2/sns/ranking/<key>/x/stills/<key>.png`)。publish-x が読む正典パス。
- `tile-map` / `scatter` / `compare` を割り当てた候補は Remotion (`/render-sns-stills`) が必要 (重いので
  量産の主軸は ranking-card。多様性で一部だけ tile-map を混ぜる場合に使う)。
- **画像はローカル R2 ミラーに出るだけで git に載らない**。publish 時に `--from-queue` が media 不在を
  検知して quick-still を再生成するため、クラウドで①③⑤だけ実行してもよい (画像は publish 時に確定)。

#### 構図の比較プレビュー

`quick-still.ts --layout spotlight|comparison|distribution --out <preview-dir> --require-png`
で、1県の数値を主役にする・最大/最小を対比する・全県の分布を見せる3構図を選べる。
例: `npx tsx .claude/scripts/sns/quick-still.ts --key waste-recycling-rate --year 2023 --layout spotlight --out .local/verification/x-visuals/spotlight --require-png`。
型の実装は `packages/ops/src/sns/lib/ranking-story-card.ts`、再現用のlayoutと年は生成先の`source.json`に記録する。
単位・年度・出典は保持し、中央値を全国平均と呼ばず、同値の最大/最小は同順位を明記する。
`--layout`省略時は全47県タイルの`all47`。この比較生成は台帳・予約添付・カタログの既定割当を変更しない。
既定割当の採択はSNS規約§2-10で扱う。表示した事実と本文の主張が合う画像を選ぶ。
検証: `node --import tsx --test packages/ops/src/sns/__tests__/ranking-story-card.test.ts`。

### ③ キャプション執筆 (LLM — このフェーズだけが判断)

`candidates.json` を読み、各要素に `caption` を足した `captions.json` を書く
(`.local/r2/sns/_queue/captions.json`)。**執筆の唯一のフェーズ**。以下を厳守:

- **型は §2-0 の該当 `template` の `structure` に従う** (本スキルに型本文は無い。`candidates.json` の各要素の `structure` が台帳の値)。
- **数値は R2 の実データのみ** (quick-still の出力 `caption.txt` / `source.json` に上位5・下位5・倍率がある)。
  推測値を書かない (`evidence-based-judgment.md`)。
- **指標の呼び方は `readerLabel` / `hook`**。「牛肉消費支出額」ではなく「牛肉への支出」と書く。
  `hook` は 47 都道府県の並びを問う汎用文なので、そのまま 1 行目にせず語彙を揃える参考にする
  (`quick-still` が出す `caption.txt` の見出しは `hook` を使った既定案)。
  正式な統計名は出典に触れるときだけ使う。
- **URL は書かず `{{url}}` トークンを 1 個だけ置く** (register が §4 の UTM URL に決定的置換する。URL を
  LLM が書くと捏造・UTM 不整合になる)。
- **ハッシュタグ 3-5 個**。本文 (URL・改行除く) は `charMax` 以下。
- **勝ちパターンを反映**: `data/sns/x-winning-patterns.json` があれば、confidence hi/mid の
  featureSignal (効く template / フック) を優先する (無ければ §2-8 相性の既定でよい)。
- 既存・同バッチと似すぎない (④の類似度ゲートで弾かれる)。

captions.json の 1 要素例:
```json
{
  "key": "lowest-temperature", "template": "question", "category": "landweather",
  "imageKind": "ranking-card", "scheduledAt": "2026-07-09T19:00:00+09:00",
  "caption": "なぜ北海道はここまで冷えるのか?\n\n最低気温の記録は本州と別次元。\n放射冷却が効く内陸盆地の宿命です。\n続きは👇\n\n{{url}}\n\n#都道府県 #気温 #統計"
}
```

### ④ lint ゲート (決定的)

```bash
node .claude/skills/sns/post-x-batch/scripts/lint-x-captions.cjs --in .local/r2/sns/_queue/captions.json
```

- 検査: 文字数 (≤ charMax) / X の重み付き文字数 ≤ 280 (日本語 1 字 2・URL 23) / ハッシュタグ 3-5 / `{{url}}` ちょうど 1・生 URL 禁止 / NG 語 / 既存・同バッチ類似度 < 0.8。
- **FAIL があれば exit 1**。指摘行を ③ で修正して再 lint。全 PASS まで ⑤ に進めない。

### ⑤ draft 登録 (決定的)

```bash
# まず dry-run で確認
node .claude/skills/sns/post-x-batch/scripts/register-drafts.cjs --in .local/r2/sns/_queue/captions.json --dry-run
# 問題なければ本登録
node .claude/skills/sns/post-x-batch/scripts/register-drafts.cjs --in .local/r2/sns/_queue/captions.json
```

- `{{url}}` を §4 UTM URL に置換し、`store.insert` で `status=draft` (`template` / `scheduled_at` /
  `media_path` / `utm_url` / `metric_keys` 付き) を積む。冪等 (同 key×template×scheduled_at はスキップ)。

## 投稿 (このスキルの範囲外・ローカルで実行)

生成した draft は **ローカルで** 消化する:

```bash
node packages/ops/src/sns/check-x-post-budget.cjs          # 週次の残枠を確認
node .claude/scripts/sns/approve-posts.cjs --list --platform x   # 承認待ち一覧 → オーナーの指示で --ids を承認 (承認済みだけが予約される)
npx tsx .claude/skills/sns/publish-x/publish-x.ts --from-queue --dry-run   # 初回必須 (予約モード確認)
npx tsx .claude/skills/sns/publish-x/publish-x.ts --from-queue             # 予約投稿 → status=scheduled
```

## 完了報告 (Output Contract)

登録した draft の一覧を 1 テーブルで報告する:
`key | template | scheduledAt | imageKind`。前置き文なし。lint FAIL があれば FAIL 件数と理由も併記。

## 関連

- 型・画像・頻度の値: 台帳 `sns.x-catalog` (意味と改訂の手順は `.claude/rules/sns-content-standards.md` §1/§2)
- カタログ API: `packages/ops/src/sns/x-catalog.cjs`
- 画像最短経路: `.claude/scripts/sns/quick-still.ts`
- 投稿 (ローカル): `.claude/skills/sns/publish-x/`
- 勝ちパターン: `.claude/scripts/sns/analyze-x-winning-patterns.mjs` → `data/sns/x-winning-patterns.json`
- オーナー agent: `.claude/agents/x-strategist.md`

タイル長期変化は `--kind tile-change --key total-population|households|births --from <年> --to <年>`。同じ定義・単位の47県で計算し、人口2025年は国勢調査確定値を使う。新規の上位・下位5県チャート生成は廃止。`quick-still` と `RankingX-Chart` は1080×1350の全47県タイルを生成する（過去のファイル名は互換維持）。予約の差し替えでも公開済みの共有素材を上書きしない。
