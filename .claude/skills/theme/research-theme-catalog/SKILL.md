---
name: research-theme-catalog
domain: data
description: テーマページ (/themes/*) の指標×チャート候補と白書由来の論点レンズを NotebookLM・公式ダッシュボード・GSCから調査し、provenance付きで提案する。theme-researcher が実行。
primary_agent: theme-researcher
allowed-tools: Read, Grep, Glob, Bash, WebSearch, WebFetch
---

# research-theme-catalog

テーマの「何を、どのチャートで、なぜ載せるか」の**素材を実際に調査して検証済み提案を出す**スキル。
採否判断・カタログ実装は行わない (theme-designer / theme-component-builder の責務)。

> 正典規約: `.claude/rules/theme-catalog-standards.md` / 実行 agent: `.claude/agents/theme-researcher.md` /
> 呼び元がAgent toolを使う場合: `.claude/rules/model-prompting.md` /
> `.claude/rules/agent-output-contract.md` (最大1体)

## ★ 実証原則 (これを破った提案は呼び元が破棄する)

以下の Stage は「説明」ではなく**実際に実行するアクション**。tool を 1 つも呼ばずに提案を出すのは失敗
(2026-07-04 に 0-tool 捏造事故あり)。**未検証の候補・実行していない調査方法・推測 URL を書かない**
(`.claude/rules/evidence-based-judgment.md`)。e-Stat 実在は必ず解決してから返す (「未確認」を残さない)。

## 使い方

```
/research-theme-catalog <theme-key>      # 例: /research-theme-catalog manufacturing
```

## 前提の確認 (Step 0)

```bash
# 既存カタログ / IndicatorSet の現状を把握 (何が既に載っているか)
cat data/themes/catalogs/<theme>.json 2>/dev/null \
  || cat packages/types/src/indicator-sets/<theme>.ts   # legacy テーマ
# 既存チャート
cat apps/web/scripts/data/page-components/theme/<theme>.json

# 公式ダッシュボードの既知ストーリーをテーマ別に抽出し、カタログ契約も確認
npm run theme:dashboard-catalog:check
npm run theme:dashboard-catalog:query -- <theme>
```

## Stage 1: 素材収集 (同一セッションの並列 tool call)

3 つを同一セッションで並列に収集する。数回の query / read で終わるため subagent は起動しない。

### 1a. NotebookLM 白書クエリ (文書読解を Google 側にオフロード)

```bash
# 台帳で対象テーマの白書ノートブックを確認
cat .claude/skills/theme/research-theme-catalog/reference/notebooks.md

# 対象テーマの白書に問う (引用付き回答だけ受領・PDF はコンテキストに載せない)
node .claude/scripts/notebooklm/notebooklm-cross-query.mjs \
  --notebooks "<対象白書ノートブック名>" \
  "<theme> の地域差を示す統計指標に加え、政策上の問い、対象集団、供給・アクセス・参加・成果等の論点を列挙してください。各項目に引用と出典統計名を付けてください。"
```

- 対象テーマの白書が**未登録**なら `notebooklm-notebook-builder.mjs find-or-create` で作成し、
  白書 PDF を `add-source` → **台帳 `reference/notebooks.md` を更新**する。
- 白書カバレッジが無い/薄いテーマは system skill `deep-research` を**質問を絞って**代替に使う。

### 1b. 公式ダッシュボード調査 (catalog → WebSearch / WebFetch)

最初に 台帳 `themes.public-dashboards` を `theme:dashboard-catalog:query -- <theme>` で絞り込み、RESAS、
デジタル庁、e-Stat、農林水産省、国土交通省、政府地方創生、都道府県・市区町村が実際に採用している
**政策上の問い・指標群・可視化形式・地理粒度**を確認する。WebSearch / WebFetch は、カタログに無い公式サイト、
`status: partial`、180日超の記録、公式メニュー変更の確認に限定する。非公式サイトは補助比較に使えても
カタログへ登録しない。

この研究カタログは「何をどう見せるか」の発見・比較用であり、指標の実在、値、取得条件を保証しない。
stats47 へ採用する前に Stage 2 の e-Stat / metric SSOT 照合を必ず行う。

#### 公式ダッシュボード研究カタログの更新契約

- 公式 HTTPS ページを実際に確認し、`verifiedAt` と `evidenceLevel` を更新する。推測 URL は登録しない。
- 1 story は `question`、`indicatorFamilies`、`visualizations`、`geographyLevels`、`stats47ThemeKeys` まで記録する。
- RESAS の公式メニュー増減は、40件の期待集合とカテゴリ件数を checker と同じ変更で更新する。
- 更新後は `npm run theme:dashboard-catalog:test` と `npm run theme:dashboard-catalog:check` を実行する。

### 1c. GSC 検索需要 (API を再取得しない)

```bash
# 既存 snapshot CSV からテーマ関連クエリの impressions/CTR を grep
grep -iE "<theme 関連キーワード>" \
  data/gsc/snapshots/*/queries.csv | sort -t',' -k3 -rn | head -20
```

## Stage 2: 実在確認 (必須・inline。estat-researcher サブ agent を spawn しない)

Stage 1 で挙がった候補を **自分で解決する**。estat-researcher を background で起動して待つと自分の turn が
synthesize せず終わる事故が続いたため (2026-07-04)、**サブ agent 委譲は使わず inline に調べる**。

```bash
# (a) 既登録かの一次チェック (登録済みなら投入不要)
grep -c '"<candidate-key>":' packages/data-configs/src/registry.ts
# (b) 既知 Gap は backlog に statsDataId 付きで documented なことがある (再利用可)
grep -iE "<theme 関連語>" .claude/todo/backlog.md
```

- 登録済み (`✅登録済`) → そのまま採用候補
- 未登録 → 自分で e-Stat を WebFetch/検索して **statsDataId + cdCat01 を突き止める**:
  - 自分で確認できた (`✅e-Stat実在(自分で確認)`) → `要ingest` 採用候補 (statsDataId を明記)
  - statsDataId は分かるが確信が持てない → `要呼び元検証(statsDataId=X)` (呼び元が最終確定)
  - e-Stat に不在 / statsDataId すら不明 (`❌不在`) → **不採用** (rejectedCandidates 行き)

論点レンズ候補は 台帳 `themes.evidence-lenses` の既存 lens/source を先に照合する。新規 source 候補は
省庁等の公式 HTTPS URL を実際に開いて確認し、関連 ranking / theme / tag はコード上の実在 route だけを残す。
NotebookLM の引用だけ、または内部導線が 0 件の候補は採用推奨にしない。

## Stage 3: 統合・提案

実在確認に合格した候補だけを、呼び元が `npm run backlog -- observe --id INDICATOR-CANDIDATES-01 --note "<候補の行>"` で足す。フォーマットは
`.claude/agents/theme-researcher.md` の「提案の出力先フォーマット」に従う。不採用・unknown・重複候補は追加しない。

論点レンズ候補は `Lens | Question | Official source | Related routes | Verdict` の table-only で呼び出し元へ返す。
候補のまま永続化せず、採択後に theme-designer が `EVIDENCE_SOURCE_CATALOG` と
`ThemeCatalog.evidenceTopics` へ反映する。

## ★ 呼び元の受け入れ検証 (捏造を機械的に弾く・書き込み前に必須)

theme-researcher を Agent tool で呼ぶ場合、呼び元は報告が指す一次資料と決定的gateを使う。
1つでも失格なら提案を保存せず、失格IDと不足証拠を記録して停止する。同じtaskの再実行を
検証手段にしない。

1. **tool_uses メタ**: 完了通知の `tool_uses` が **0 なら即破棄** (何も調査していない = 捏造)。
2. **self-audit 行**: `未検証候補=0` か。0 でなければ破棄。
3. **statsDataId のスポット検証**: 未登録候補から 1〜2 件選び、その statsDataId が e-Stat に実在するか
   呼び元が自分で確認する (`/inspect-estat-meta <statsDataId>` or `curl` e-Stat API)。実在しなければ破棄。
4. 合格したら呼び元が上の `observe` で書く (agent には返させ、書かせない)。

## 章と見せ方の一括設計 (2026-10-31)

テーマの章 (読者の悩み → 問い) と指標カードの見せ方 (推移・数値・県別比較・男女・構成比) は、NotebookLM が白書を参照して
作った設計案を `.local/theme-design/proposals/<theme>.json` に置き、機械の検査を通して catalog に書く。
見せ方の型と問いの対応は `.claude/rules/theme-catalog-standards.md` §3.0。
見せ方はモデルの判断を信用せず、年数・単位・件数でデータの形に合わせ直す。

```bash
npx tsx .claude/scripts/themes/dashboard-design/build-inventory.ts               # 指標ごとの年数・単位を R2 から数える
node .claude/scripts/themes/dashboard-design/ask-notebooklm.mjs [theme ...]     # 設計案 (1 テーマ 1〜3 分。保存済みは飛ばす)
npx tsx .claude/scripts/themes/dashboard-design/apply-design.ts <theme>          # 差分の要約だけ
npx tsx .claude/scripts/themes/dashboard-design/apply-design.ts --write <theme>  # catalog に書く
npm run generate:catalog --workspace=@stats47/data-configs && npm run validate:catalog --workspace=@stats47/data-configs
```

### 上限と第 2 の案 (2026-12-12)

- **上限はページの契約** `data/themes/viewpoints/page-contract.json` (章・1 章のカード・図・数値タイルの数、ページの高さ)。
  `ask-notebooklm.mjs` はこの上限と、公式ダッシュボード研究 (`data/themes/research/public-dashboards.json`) のうち
  そのテーマに紐づく問いと見せ方を指示文に入れる。上限を超えた案は `validate:catalog` の `[page-*]` 警告で分かる
  (今の超過件数は warning baseline で止めてあり、増やすと落ちる)。
- **Codex に独立した案を出させる。** NotebookLM の案は白書 1 冊の論点に寄るので、同じ材料 (指標の一覧・契約・
  ダッシュボードの問い) を `mcp__codex__codex` (`sandbox: read-only` / `approval-policy: never`。`.claude/rules/codex-mcp.md`)
  に渡し、NotebookLM の案を見せずに同じ行形式 (`CHAPTER|…` / `BLOCK|…` / `DROP|…`) で章立てを出させる。
  2 つの案で問いが一致した章は採り、片方にしかない章は検索の需要 (Stage 1c) で採否を決める。どちらの案も
  そのまま書かず、`apply-design.ts` の機械の検査を通す。
- **描画を採点する。** カタログを書いたら localhost で `theme-critic` に採点させる (入力の作り方は `.claude/agents/theme-critic.md`)。
  BLOCK が残る間は公開しない。

## 完了後の引き継ぎ (このスキルの外)

```
提案 (backlog.md)
  → 人間レビューで採否決定
  → theme-designer が採択分を catalog JSON 化 (data/themes/catalogs/<theme>.json)
     + THEME_CATALOGS 登録 + npm run generate:catalog + validate:catalog
  → theme-component-builder が componentProps (estatParams 等) を詳細化
  → data-ingester が未登録指標を e-Stat → R2 投入

論点レンズ候補 (chat table)
  → theme-designer が公式 source / route を再確認
  → `themes.evidence-lenses` + ThemeCatalog.evidenceTopics
  → validate:catalog → ThemeEvidenceTopicsSection → nav_surface=theme_evidence
```

## モデル役割分担 (トークン節約)

| 役割 | モデル |
|---|---|
| Stage 1 収集 (NotebookLM/競合/GSC) | theme-researcher が tool を直接実行 |
| Stage 2 実在検証 | theme-researcher が inline tool で確認 |
| 統合・提案文書化 (theme-researcher 本体) | sonnet |
| 提案採否・カタログ設計 | メインセッション (上位モデル) |
| 第 2 の章立ての案 | Codex MCP (Claude の外・read-only) |
| 描画の採点 | `theme-critic` (opus / high・read-only) |

## 関連

### 128候補の判断・検証を再利用する

採否・統合先・保留の再開条件と初回実装仕様は `reference/theme-feasibility-catalog.json` の
`decision` / `firstBatch` / `implementationWaves` を参照する。A/B/Cは調査時点の実現性評価で、
採否や公開状況ではない。後続の作業入口は `.claude/todo/backlog.md` の `THEME-EXPANSION-IMPLEMENT-01`。

- 全件の判断、統合先、実装順と初回指標の比較年を検査: `npm run theme:expansion:check`
- テーマを実装・統合したら、候補と実装済みテーマの対応 (`decision.implementedThemeKey`) を ThemeCatalog から書き戻す: `npm run theme:expansion:record` (`.claude/scripts/themes/record-theme-expansion.mjs`)。書き戻した後に上の check を通す
- 欠測・地理混入・重複・不正な引き渡しを拒否するテスト: `npm run theme:expansion:test`
- コード明記のSSDS系列を再取得: 既存の `NEXT_PUBLIC_ESTAT_APP_ID` を環境に設定して `npm run theme:expansion:verify`

実装は `.claude/scripts/themes/verify-theme-expansion.mjs`、取得証拠は
`data/estat/theme-expansion-verification.json`。生のAPI応答は既定で
`/tmp/stats47-theme-expansion-api/` に保存し、gitには取得条件・hash・年別県数・欠測を残す。
再取得は候補の採否を変更しない。原典の年度・母集団・系列改定の判断は担当が確認し、
`check` を再実行する。公式ファイル・GIS・コード未解決指標まで検証済みとは扱わない。

### 関連資料

- 規約: `.claude/rules/theme-catalog-standards.md`
- agent: `.claude/agents/theme-researcher.md`
- 白書台帳: `reference/notebooks.md`
- 公式ダッシュボード研究カタログ: 台帳 `themes.public-dashboards`
- 後続スキル: `/design-theme-charts` (チャート設計) / `/insert-theme-components` (反映) / `/audit-theme-components` (監査)
