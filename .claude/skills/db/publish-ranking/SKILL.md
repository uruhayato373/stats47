---
name: publish-ranking
domain: data
description: ランキングを isActive:true から本番で 200 を返す公開状態まで一気通貫で届ける。ranking-publisher agent を起動し、observations 投入→ranking-items→KNOWN/SITEMAP 同期→deploy→本番実測(Googlebot UA 200)を管理。Use when user says "ランキング公開", "publish-ranking", "metric を本番公開", "ranking を 200 にする"。
primary_agent: ranking-publisher
---

新規 / 有効化した metric のランキングを **本番で 200 を返す公開状態まで届ける** 起動口スキル。

**本スキルは実コードを書かない。** `ranking-publisher` agent (公開多段パイプラインの単一オーナー) を起動し、
公開すべき key を渡すだけ。ロジック・OUTPUT FORMAT・本番実測は agent 定義 (`.claude/agents/ranking-publisher.md`) に閉じる。

## なぜ必要か

`MetricConfig.isActive:true` にしただけでは本番公開されない。本番アプリは R2 snapshot + 派生キーリスト
(KNOWN / SITEMAP / INDEXABLE) と整合して初めて 200 を返す。未整合だと 404 / sitemap 未掲載のまま放置される
(memory `project_ranking_publish_pipeline_gap`: 2026-06-03 に 122 metric を有効化したが未反映で全件未達)。
正典: `.claude/rules/metric-config-standards.md` §isActive:true ≠ 本番公開。

## 引数

```
/publish-ranking <key1> [<key2> ...]        # 指定 key を公開状態まで
/publish-ranking --since <YYYY-MM-DD>       # その日以降に isActive 化した metric をまとめて (agent が差分抽出)
```

## 手順

1. **公開対象 key の確定**: 引数の key、または「今月 config 化した metric」を列挙。実在チェック
   (`ls data/metrics/<key>.ts` + `isActive:true`)。
2. **ranking-publisher agent を起動** (`mode: "bypassPermissions"`)。agent が下記を一括管理:
   - 観測値投入が未済なら data-ingester に `/page-data-batch --metric <key>` を委譲
   - `gh workflow run sync-snapshots.yml -f only=ranking-items` で R2 item.json 生成 (完了待ち)
   - sync-snapshots の後段 `sync-ranking-keys` job が KNOWN/SITEMAP を再生成して develop へ直接記録する
     (本番へ出るのは次の develop→main のデプロイ。キーが減るときだけ main 宛ての PR になり、人が確かめる)
   - GONE 誤登録がないか `ranking-key-consistency.test.ts` を確認
   - deploy 後に **Googlebot UA で本番 200 を実測** (agent の OUTPUT FORMAT で必須)
3. **月次バッチ運用**: 月末に当月 config 化分をまとめて 1 回起動する (毎回デプロイしない・デプロイ規律)。

## 規約

- **コードを書かない** (orchestrator)。公開ロジックは ranking-publisher agent に閉じる。
- **デプロイ規律**: キーの本番反映は次の develop→main のデプロイ。ユーザー承認を得てまとめて出す (`.claude/rules/branch-workflow.md`)。キーが減るときの PR は、減少に心当たりがあるときだけマージする。
- **実証ベース**: 本番 200 を Googlebot UA で実測してから「公開済み」と言う (`.claude/rules/evidence-based-judgment.md`)。
- **KNOWN を手で再生成して develop 経由で出す場合**: `sync-ranking-keys` job の画像生成段は通らないが、develop への push と
  6 時間おきの定期実行で `ranking-ogp-new-keys.yml` が動き、develop にあって main に無いキーのうち og:image が R2 に無いもの
  (1 回 1500 件まで) の OGP を R2 に作る (2026-10-08 に追加。それまでは手で作り忘れると、デプロイ後の route smoke が
  `og:image 404` で落ちていた)。run が R2 書き込みの待ち枠を奪われて取り消されても、次の実行が同じキーを拾い直す
  (2026-11-24 R2-WRITE-PENDING-DISPLACE-01)。main へマージする前に、最新の run の plan job が `missing=0` を出したことを確かめる。
  急ぐときだけ `gh workflow run generate-ogp-images.yml --ref main -f type=ranking -f ranking_keys=<key,...> -f apply=true`
  を起動する (ranking カード WebP は 2026-11-14 に生成を止めたので `type=ranking-cards` は無い)。

## 参照

- agent: `.claude/agents/ranking-publisher.md` (公開パイプラインの単一オーナー)
- keys 自動同期: `.github/workflows/sync-snapshots.yml` (sync-ranking-keys job)
- 公開判定の正典: `.claude/rules/metric-config-standards.md` §isActive:true ≠ 本番公開
- SSG 保全: `.claude/rules/nextjs-ssg-preservation.md` (R2 依存 route に generateStaticParams を付けない)
- 月次 metric 拡充の全体像: `.claude/agents/ranking-expander.md` (+ ブログSEO戦略は `.claude/agents/blog-seo-strategist.md` §戦略コンテキスト)
