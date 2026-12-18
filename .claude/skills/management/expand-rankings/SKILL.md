---
name: expand-rankings
domain: data
description: |
  SSDS 由来のランキングを検査を通った候補から継続拡充 (計測は公開後の追加投資の判断に使う。2026-12-18 に公開の関門を外した)するループ。
  build-expansion-queue で候補をスコア → 次バッチ生成 (gen-ssds-configs) → 投入・公開を委譲、で回す。
  GSC の計測は公開後の追加投資の判断に使う。旧 expand-indicators (Phase 7 で廃止) の再構築。
  Use when user says "ランキング拡充", "指標追加", "/expand-rankings".
argument-hint: "[--next <N>] [--measure] [--week YYYY-Www]  (無引数=キュー最新化+状態表示)"
primary_agent: ranking-expander
---

# expand-rankings — ランキング拡充ループ

検査 (値・年・単位・重複) を通った候補からランキングを継続的に増やす 1 コマンド。GSC の実測は、公開後にどの系統へ追加で投資するかの判断に使う。
ブログ是正ループ (`/brushup-blog` + remediation-queue) と同型の「状態SSOT + スキル + エージェント + 週次計測」。

## 設計思想 (最重要)

実測で判明: **e-Stat 全展開 = 17万 metric は不可能・大半が低需要** (既存 2,141 本の 41% がゼロ表示、
クリックは上位 50 本に 49% 集中)。認知度の高い指標はほぼ既存済。だから **闇雲に増やさない**。
薄いページの量産は、公開を計測待ちで止めることではなく、**検査を通った候補だけを出す**ことで避ける (2026-12-18 のオーナー決定で、公開を計測待ちで止める関門は外した)。

## 真実源

- 状態SSOT: `data/estat/expansion-queue.json` (candidate/generated/published/measured + categoryTraffic)
- 候補プール: `data/estat/ssds-candidates.json` (enumerate-ssds-indicators.mjs → CI で再生成)

## 使い方

```bash
# キュー最新化 + 状態表示 (候補をスコア・生成/公開状態を検出・upsert)
node .claude/scripts/estat/build-expansion-queue.mjs

# 週次監査の再実行。県と市の表の写しを読み、検査記録と確認用の変更案を出す。定義は変更しない
npm run estat:expansion-audit -- --proposals /tmp/reviewed-proposals.json

# 次バッチの選定 (検査を通った候補。検査前の一覧は --preview 30)
node .claude/scripts/estat/build-expansion-queue.mjs --next 30

# 公開バッチの GSC 流入を計測しキューに反映 (公開 4 週後)
node .claude/scripts/estat/measure-expansion-impact.mjs [--week YYYY-Www]
```

## ループ手順 (ranking-expander エージェントが実行)

1. **キュー最新化** — `build-expansion-queue.mjs`。題名の重複で外した候補は、キューの `excluded` に相手の指標と理由が残る。同名の相手が公式の「…当たり」の率だけなら、総数として残る (`subtitleHint: 総数`。判定は `packages/ops/src/estat/title-collision.mjs`)。
2. **状態確認** — 未公開の generated があるなら投入・公開 (下記 3-4) を並行で進める。計測を待って生成を止めない。
3. **投入** — `data-ingester` に委譲 (page-data-batch → R2)。
4. **公開** — `ranking-publisher` に委譲 (KNOWN/SITEMAP 再生成 → deploy → 本番 200 実測)。デプロイは溜めて 1 回。
5. **計測 (公開後の追加投資の判断用。次の生成の条件ではない)** — 公開 4 週後、`gsc-analyst` → `measure-expansion-impact.mjs` → build 再実行。
6. **次バッチ** — `--next N` で選定 → spec 作成 → `gen-ssds-configs.mjs` → validate → `--mark-generated`。
   管理画面の「データ → 指標の拡充候補」で市と県の実績、調査、掲載先、保留理由を確認する。`--next` は値・年・重複の検査を通った候補をすべて返す (県版の表示があるカテゴリに絞る条件は 2026-12-18 に外した)。確定 28 日の表示は公開後の追加投資の判断に使い、行なしは未観測として扱う。市の表示を県に合算しない。県版追加は既存キーを使い、確認用の変更案で出典と年範囲を照合する。

## 段階的検証

- 生成後: `npm run metrics:regen-derived` (build:registry を含む派生物の一括再生成。分析パックの段は e-Stat の appId を環境に要る) + `npm run validate:config` + `npm run validate:years` (@stats47/data-configs)。error 0 必須。
- key: 英語 kebab (SEO)。GONE 衝突・dup-title (lint は括弧内全除去で正規化) は gen-ssds-configs が skip。
- 年の区切り (`yearFormat`) は gen-ssds-configs が e-Stat の定義の期間から決める。決まらない spec は書かずに exit 1 で止まるので、調査の年の呼び方を一次資料で確かめて `data/estat/ssds-year-format/decisions.json` に足す (`--dry-run` で書かずに確認できる。検査: `npm run estat:ssds-year-format:check`、規約: metric-config-standards.md「SSDS の `yearFormat`」)。

- 市区町村の表だけを出典にして指標を作らない。同じ項目が都道府県の表にあるなら、出典を都道府県の表にして `entities` を `["prefecture", "city"]` にする (市区町村の値は同じ項目名で引かれる)。検査: `npm run estat:ssds-level:check` (`.claude/scripts/estat/check-ssds-level-coverage.mjs`。preflight・PR の CI。対応表は `data/estat/ssds-level-links.json`)。`--next` の先頭に並ぶ `levelGap: true` は新しい指標ではなく、`cityMetricKey` の指標の出典を替える作業 (カード `RANKING-PREF-LEVEL-GAP-01`)。

## 関連

- エージェント: `.claude/agents/ranking-expander.md` (キュレーション判断のオーナー)
- スクリプト: `.claude/scripts/estat/{build-expansion-queue,gen-ssds-configs,measure-expansion-impact,enumerate-ssds-indicators,fetch-estat-meta}.mjs`
- 知見/状態: memory `project_estat_expansion_pipeline_2026_07` / `data/estat/expansion-queue.json`
- 正典: `.claude/rules/metric-config-standards.md` / `.claude/rules/estat-api.md` / 現在計画は `.claude/todo/weekly.md`
- 対比: `.claude/skills/blog/brushup-blog/reference/blog-remediation-loop.md` (同型の型)
