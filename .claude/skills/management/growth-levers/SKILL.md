---
name: growth-levers
domain: strategy
description: "AdSense のページ種別ごとの収益から、今週張る施策 (ランキングの追加・ブログ・市区町村・テーマの説明・都道府県・SEO・家計調査) を決め、既存の担当スキルへ 1 件ずつ渡す週次ループ。重い文章は NotebookLM・ローカル AI・Codex に回し、Claude は選ぶことと最後の意味レビューだけに使う。Use when user says 施策を決める, 何に張るか, growth-levers, アクセス向上の週次."
primary_agent: growth-orchestrator
---

# growth-levers — AdSense の数字から今週の施策を決めて回す

施策を実行する仕組みは、施策ごとに既にある (下の表の「担当」)。このスキルが持つのは、
**どれに張るかを数字で決めること**と、**重い作業を安い道具へ振り分けること**の 2 つだけ。
施策の中身の手順は担当のスキルに書いてあり、ここに写さない。

2026年12月31日締切の `ADSENSE-YEAREND-2026-01` は[7日間の実行手順](reference/year-end.md)を使う。週次の重点選定と並行して既存の全対象を処理し、施策ごとの公開・試験条件を守る。

## 週の流れ

| 段 | 何をするか | 誰が | Claude のトークン |
|---|---|---|---|
| 1. 表 | `node .claude/scripts/metrics/growth-levers.mjs` で施策の表を出す | 決定的なスクリプト | 0 |
| 2. 選ぶ | 表から今週張る施策を最大 2 つ選ぶ (下の「選び方」) | Claude | 少し |
| 3. 実行 | 選んだ施策の担当スキルを Read し、work package を 1 つずつ進める。重い文章は下の「安い道具」へ | 担当の agent と安い道具 | 少し |
| 4. 判定 | 公開・数値の可否は決定的な検査だけで決める | 検査のスクリプト | 0 |
| 5. 記録 | 着手したものはカードへ、効果を見るものは `improvements.md` へ (書き手の分担は下) | Claude | 少し |

表の計算 (`packages/ops/src/metrics/growth-levers.mjs`) は、施策ごとに対象の掲載面の直近の週を、その前の連続 3 週の平均と比べる。
並べ順は「PV が 10% 増えたら週に何円増えるか」(直近の週の収益 × 0.1) の大きい順で、結んだカードが待ちの施策は下に回る。
SEO と家計調査は特定のページ種別に結べないので、並べ替えの外に出る。管理画面のホームと `npm run weekly:audits -- --only revenue-decisions` も同じ計算を使う。
掲載面と親分類の週次履歴、AdSense の確定窓、国内 GA4、計測サイクルの照合は `packages/ops/src/metrics/decision-report.mjs` に集約。作業の待ちは backlog と annual、判定日は improvements、効果は同じ施策IDの週次判定と再評価から読む。旧週の再計算 `--week` は掲載面の比較専用。現在の採否に流用しない。

## 選び方

1. 「待ち」の施策は選ばない (カードの待ちの理由と期日が表に出る)。
2. 上から順に、**着手できるカードがある施策**を最大 2 つ選ぶ。カードが「先に直す不具合」なら、その施策は新しく足す前に不具合を直す。
3. 今月の重点 (`.claude/todo/monthly.md` の `focus_domains`) と合わない施策を選ぶときは、理由を 1 文書く。
4. PV が大きく減っている施策 (前の 3 週の平均から -20% 以下) は、足す前に原因を見る。担当は `search-growth` の `triage` (GSC の表示回数・掲載順位の変化)。
5. SEO と家計調査は、上の 2 つの題材として使う (例: ブログを選んだ週に、家計調査の切り口から 1 本)。

## 施策と担当

| 施策 | 対象のページ | 担当のスキル | agent |
|---|---|---|---|
| ランキングの追加 | `/ranking/*` | `.claude/skills/management/expand-rankings/SKILL.md` | ranking-expander |
| ブログ記事 | `/blog/*` | `.claude/skills/blog/plan-article-queue/SKILL.md` → `draft-from-trend` | article-writer |
| 市区町村 | `/municipalities/ranking/*` (全国版と県内版だけ) | `MUNI-PREF-RANKING-WAVES-01` の経路 (`generate-municipality-ranking.ts`) | ranking-content-author |
| テーマページの説明 | `/themes/*` | `.claude/skills/theme/optimize-themes/SKILL.md` | theme-designer |
| 都道府県のページ | `area-pref` (県ページのみ) | `.claude/skills/area/databook-editorial/SKILL.md` | area-curator |
| SEO 改善 (横断) | 全ページ | `.claude/skills/analytics/search-growth/SKILL.md` | gsc-analyst |
| 家計調査 (横断) | ランキング・ブログの題材 | `.claude/skills/blog/plan-article-queue/SKILL.md` (切り口台帳 `data/surveys/lenses/kakei-chousa.json`) | article-writer |

施策とカード・agent の結び付きは `packages/ops/src/metrics/growth-levers.mjs` の `LEVERS` / `CROSS_LEVERS` が正本 (担当のスキルのパスはこの表が正本)。カードを足す・替えるときはそこを直す。

## 安い道具 (Claude のトークンを使わない作業)

| 作業 | 道具 | 守ること |
|---|---|---|
| 背景の調査 (白書・制度・定義) | NotebookLM (`.claude/skills/blog/notebooklm-research/SKILL.md`、ランキングの解説は `bash .claude/scripts/ai-content/run-notebooklm.sh <key>`) | 数値は記事に入れない (公式表と R2 で照合)。認証切れ (exit 2) は人が `notebooklm login`。無人の定期実行には入れない |
| 短い下書き (テーマの説明 120 字・見出し案・要約・分類) | ローカル AI (Ollama `qwen3:8b`) を `node .claude/scripts/local-ai/guard.mjs -- <コマンド>` で包んで呼ぶ | 同時 1 本・空きメモリ 3 GiB 以上を guard が守る。判定と数値は使わない (`triage-github-issues.mjs` と同じ設計) |
| 中くらいの下書き・独立したレビュー | Codex (`.claude/rules/codex-mcp.md`。スクリプトからは `codex exec --ephemeral` を read-only と `--output-schema` で) | 書き込みを任せるときは触ってよいパスを冒頭で列挙。commit・push・公開はさせない |
| 公開・数値の可否 | 決定的な検査 (`audit-ai-content.mjs`・`npm run content-types:check`・ブログの factual gate・`validate:config`) | 検査を通らないものは出さない。LLM に合否を判断させない |
| 施策を選ぶ・最後の意味レビュー 1 回 | Claude (agent は sonnet) | 同じものを別の agent でやり直させない |

安い道具の出力は下書きで、そのまま公開しない。必ず上の決定的な検査を通す。

## 記録 (書き手の分担を守る)

- 新しく着手する作業: `npm run backlog -- search` で探し、同じ成果のカードがあれば `observe`、無ければ `file` (`.claude/rules/todo-standards.md` §7)。
- 効果を観測する施策: `improvements.md` は `improvement-triage` が書く (排他)。`[kpi:]` と `[target:]` を付けて渡す。
- 週次計画 (`.claude/todo/weekly.md`) は書かない。`/weekly-plan` がこの表を読んで今週の枠に入れる。
- 表そのものは保存しない (同じ記録から同じ表が作れる)。

## 停止条件

- 掲載面・親分類の週や合計が不一致、確定窓が不正、または終了から14日超 → 選定を保留し、週次監査のエラーに示された出所を確認する。
- 公開・本番反映・R2 の正本の上書き・外部サービスの設定変更は、このループから行わない (承認の線引きは `todo-standards.md` §7)。
- 選んだ施策のカードが待ちに変わったら、その週は着手しない。

## 報告の形

```
## 施策の表 (growth-levers.mjs の出力をそのまま)
## 今週選んだ施策 (最大 2)
| 施策 | 理由 (表の数字) | work package | 道具 | 完了条件 |
## 記録したカード / improvements への引き渡し
起票候補: …
```
