---
paths:
  - "docs/**"
  - ".claude/config/docs-governance.json"
  - ".claude/{skills/management,todo}/**"
  - ".claude/agents/{improvement-triage,todo-curator,gsc-analyst,theme-portfolio-manager,open-data-curator}.md"
---
# ドキュメント作成・配置・整理ガバナンス

stats47の文書を作成・更新・統合・削除するときの唯一の判断規則。Claude CodeとCodexは
`CLAUDE.md`（`AGENTS.md`は同ファイルへのsymlink）から本規則を参照する。

決定的に検査できる許可パス・固定ファイル・必須field・鮮度上限は
`.claude/config/docs-governance.json`を機械契約とし、本規則と異なる独自ルールを
skill、agent、prompt、READMEへ複製しない。

## 基本方針 (2026-07-30 以降)

> **「現在の判断と未完了タスクは docs/、記録と定期履歴は `data/<取得元>/`、エージェント運用の状態だけ `.claude/state/`、PRで閉じるチケットと自動アラートだけ Issues」**

単発の講評や会話の逐語録は保存しない。再利用する分析は下記に従う。未完了の対策だけをTODOへ具体化し、恒久判断は既存の戦略・rules・READMEへ直接統合する。
置き場の区分は `data-storage.md` が正本で、本規則はそれに揃える (2026-11-14 に食い違いを解消した)。

## 分析と提案の記録

分析前に領域の台帳と `git grep -n -e '原票IDまたは題材' -- data/reviews/analyses` を確認する。過去の結論を流用するときは観測日・対象範囲・現在の方針を照合する。

- 実験・監査・週報に採否の理由と再検討条件まで残る場合はそこを参照する。複数の記録を突き合わせた判断や、原票を閉じた後も再検証する重要な提案に既存の保存先がなければ、分析担当が `business.analyses` にその分析本文を残す。会話の復元が必要な場合は原文と再構成を区別する。
- ファイル名 `YYYY-MM-DD-題材の英数字slug.md` の拡張子を除いた部分を識別子とする。冒頭の YAML に `title`、`date`（記録日）、`domain`（領域ID）、`author`、`tasks`（関連原票IDの配列、該当なしは空配列）を置く。本文では問い、観測日と根拠へのリンク、判明した事実と仮説、提案の採否と理由、再検討条件を区別する。
- 原票の状態・期日・優先順位は転記しない。閉じた原票は `git log -S '原票ID' -- .claude/todo` で辿る。前提や判断が変わったら以前の記録を参照して差分を残す。過去の採択は新たな外部操作の承認を意味しない。認証情報・個人情報・非公開の原資料は含めない。

## 新規作成の原則

新規Markdownファイルは例外とし、次の順に統合先を探す。

1. 同じ判断範囲を持つ既存SSOTを更新する。
2. 未完了の行動なら`.claude/todo/`の固定バックログへ追加する。
3. コードに密結合する仕様なら対象コード近傍の`README.md`へ置く。
4. agentの実行規約・手順なら`.claude/rules/`または`.claude/skills/`へ置く。
5. 計測・監査・レビュー・是正キュー・比較用の定期履歴など、事業として見返す記録なら`data/<取得元>/`へ置き、カタログ (`config/datasets.mjs`) に行を足す。エージェント運用の状態なら`.claude/state/`へ置く (判断は`data-storage.md`)。
6. skillの`reference/`には手順・契約・テンプレだけを置く。`reference/{reviews,audits,reports}/`は作らない (`npm run check-datasets`が未宣言として止める)。
7. 上記に統合できず、人が継続的に意思決定へ使う独立した責務がある場合だけ新規作成する。

新規作成時は「既存SSOTへ統合できない理由」「owner」「削除または見直し条件」を差分から説明できなければならない。
`00_プロジェクト管理`、`01_技術設計`、`todo`は固定構成のため、新規ファイルを追加しない。

## 文書の責務境界

| 種別 | 保持する内容 | 保持しない内容 |
|---|---|---|
| 戦略・技術設計 | 現在採択している判断、境界、不変条件 | 週次値、完了工程、長い作業ログ |
| 実装計画 | activeな領域実装の契約、受入条件、関連backlog | 完了済みPhase、単発prompt、status台帳の複製 |
| TODO | 未完了の行動、owner、優先度、次、完了条件 | 完了履歴、レビュー全文、恒久知識 |
| rule / skill / README | agent規約、反復手順、コード固有契約 | 現在の優先順位、期限、週次実測 |
| data / state | 機械状態、再生成値、比較に必要な履歴、監査・レビューの記録 | 人が読む戦略の複製 |

同じ事実を複数箇所に書かない。参照先をリンクし、status・期日・件数・実装手順の正典を混在させない。

## 判定軸

### docs/ に置くもの

| データ | 配置先 |
|---|---|
| 戦略・要件・ペルソナ・ロードマップ | `docs/00_プロジェクト管理/` `docs/02_実装計画/` |
| 技術設計・アーキテクチャ | `docs/01_技術設計/` |
| 現在の月次・週次計画 | `.claude/todo/{monthly,weekly}.md`（上書き。履歴はgit） |
| agent用週次レビュー | `data/reviews/weekly/YYYY-Www.md` |
| 週次メトリクス | `data/<取得元>/`（機械が書く記録。人手Markdownを複製しない） |
| 批判的レビュー・事前検死・監査の未完了策 | `.claude/todo/{improvements,backlog}.md`。優先度・実行順・停止条件・完了条件を付ける |
| 定期レポート・比較用履歴 | `data/<取得元>/` (カタログに行を足す。例: `data/sns/{weekly-reports,competitor-scans,x-winning-pattern-reports}/`・`data/blog/winning-pattern-reports/`)。skill の `reference/` には手順・契約・テンプレだけを置く。人間向け全文をdocsへ複製しない |
| 改善施策の一覧・TODO (gsc / ga4 / adsense / psi / affiliate / cloudflare-cost 等) | `.claude/todo/improvements.md` |
| 未分類の思いつき TODO | `.claude/todo/backlog.md` へカード起票 (タグ無し = 分類待ちとして検査が集計 → `.claude/rules/todo-standards.md`) |
| セッション残タスク | `.claude/todo/backlog.md` へカード起票 (改善施策のみ improvements.md。2026-07-22 に一時ハンドオフ文書を廃止) |
| **テーマ関連のレビュー・監査・運用設計** | レビューと監査 = `data/themes/{reviews,audits}/` (台帳 `themes.reviews`・`themes.audits`)、運用設計 = `.claude/skills/theme/manage-theme-portfolio/reference/テーマポートフォリオ運用.md`。最新状態は `data/themes/portfolio.json`、未完了策はTODO |
| **survey 関連のレビュー・監査・運用設計** | レビューと監査 = `data/surveys/{reviews,audits}/` (台帳 `surveys.reviews`・`surveys.audits`)、運用設計 = `.claude/skills/survey/manage-survey-portfolio/reference/surveyポートフォリオ運用.md`。最新状態は `data/surveys/portfolio.json`、未完了策はTODO |
| **アフィリエイト運用の台帳・監査・実験仕様 (例外)** | 広告在庫・直接配置 = git TS (`apps/web/scripts/affiliate-{ads,direct-placements}-data.ts`)、規約 = `.claude/rules/affiliate-ads-standards.md`、手順 = `.claude/skills/ads/*/SKILL.md`、機械状態 = `data/affiliate/*.json`、詳細履歴 = `data/improvement/affiliate-improvement/` — agent (affiliate-manager) 主導のため docs に置かない (2026-07-15 オーナー判断。旧 `docs/40_アフィリエイト管理/` は廃止済み、移行履歴はgitに保持) |
| **商品ポートフォリオの実装・運用詳細 (例外)** | 進捗 = `.claude/todo/backlog.md`、商品生成規約 = `.claude/rules/data-pack-standards.md`、横断チャネル詳細 = `.claude/skills/product/build-data-pack/reference/multi-channel-content-product-factory.md` — Claude Code／商品管理agent向けの実行情報を実装計画へ重複させない (2026-07-29 オーナー判断で実装計画から移設) |
| **SNS競合リサーチ運用 (例外)** | X投稿単位 = `.claude/skills/sns/x-viral-research/SKILL.md`、X/Instagramのアカウント単位 = `.claude/skills/sns/competitor-scan/SKILL.md` — 未採択の専用Playwright collector仕様を実装計画へ保持せず、既存skillを運用SSOTにする。Instagram投稿単位collectorが必要なら同skillの拡張として再提案する (2026-07-29 オーナー判断) |
| **サイト回遊グラフ・レコメンド実装詳細 (例外)** | 進捗 = `.claude/todo/backlog.md`の`KAIYU-HUB-01`、詳細 = `.claude/skills/analytics/seo-audit/reference/site-navigation-graph.md`、監査入口 = `/seo-audit --focus content` — ページ横断の内部リンク監査・実装契約をagent参照へ一本化する (2026-07-29 オーナー判断で実装計画から移設) |
| **検索成長基盤・週次計測契約 (例外)** | 進捗 = `.claude/todo/backlog.md`の`SEARCH-OBSERVABILITY-RELEASE-01`、運用入口 = `.claude/skills/analytics/search-growth/SKILL.md`、基盤契約 = 同`reference/platform-contract.md`、週次契約 = 同`reference/weekly-cycle-contract.md` — CLI/MCP/metrics/週次agentが共有する恒常契約をskill配下へ一本化する (2026-07-29 オーナー判断で実装計画から移設) |
| ブログ / note コンテンツ backlog | `docs/30_note記事企画/backlog/` |
| 機能 / 自動化 / 指標拡充 backlog (未着手) | `.claude/todo/backlog.md` |

### GitHub Issues に置くもの

週次レビューへ移した監査 (サイト内リンク・出典・ランキング整合・CI の健全性・文書の整合・調査分類・note・ブログ是正) は
2026-10-26 から Issue を作らない。`npm run weekly:audits` の結果をレビュー本文の「課題・ブロッカー」とバックログカードに書く。

| データ | ラベル | 起票方法 |
|---|---|---|
| 機能改修・実装タスク (PR で close される) | `enhancement` | 人間が `gh issue create` |
| バグ修正 | `bug` | 人間が `gh issue create` |
| Muse の週次提案 (収益 10 倍へ向けた打ち手。週次レビューが backlog へ取り込んで閉じる受け口) | `muse-weekly` | Muse の週次の予定タスク。取り込みは `/weekly-review`「Muse の週次提案の取り込み」 |
| Cloudflare 日次 usage 閾値違反 | `cloudflare-alert,auto-generated` | `.github/workflows/cloudflare-usage-daily.yml` |
| PSI 週次計測の閾値違反 | `psi-alert,auto-generated` | `.github/workflows/fetch-metrics-weekly.yml` の psi job |
| OGP/カード/note 画像の生成漏れ (自動修復後も残存) | `ogp-alert,auto-generated` | `.github/workflows/quality-suite-weekly.yml` の ogp-images job |
| テーマチャートの e-Stat 取得失敗 | `theme-alert,auto-generated` | `.github/workflows/quality-suite-weekly.yml` の theme job |
| e-Stat → R2 更新の失敗 | `data-refresh-alert,auto-generated` | `.github/workflows/data-refresh.yml` |
| 相関 snapshot 再計算の失敗 | `correlation-alert,auto-generated` | `.github/workflows/correlation-refresh.yml` |
| GSC カバレッジ是正キューの異常 | `coverage-alert,auto-generated` | `.github/workflows/fetch-metrics-weekly.yml` |
| ページ肥大化・重複・速度の週次監査でerror違反 | `page-quality-alert,auto-generated` | `.github/workflows/quality-suite-weekly.yml` の page-quality job |
| ページ UI の週次確認 (新しく出た UI 違反 + スクショを見た agent の指摘。直すものはバックログへカード化) | `ui-review-alert,auto-generated` | `.github/workflows/quality-suite-weekly.yml` の page-quality job |
| 予約中の SNS 投稿画像の週次確認 (機械検査 + 画像を見た agent の指摘) | `sns-review-alert,auto-generated` | `scripts/scheduled/sns-image-review.sh` (X / Threads の画像がこの Mac にしか無いため CI ではない)。2026-12-03 に SNS の保留で日次タスクの配線から外した。再開するときは日次タスクの朝の枠へ戻す |
| GSC週次レビュー・候補判断・次週計画の接続異常 | `gsc-cycle-alert,auto-generated` | `.github/workflows/gsc-operations-cycle-weekly.yml` |
| 週次・月次レビューと計画の期限切れ・必須見出しの欠落・申し送りの行き先なし (振り返りの段の停止) | `review-cadence-alert,auto-generated` | `.github/workflows/review-cadence-guard.yml` |
| 国土数値情報カタログの更新検知 | `ksj-catalog,auto-generated` | `.github/workflows/ksj-catalog-monthly.yml` |
| 本番デプロイ後スモークテスト (health check / Playwright) の失敗 | `post-deploy-alert,auto-generated` | `.github/workflows/post-deploy-smoke.yml` |

定期監視の domain alert は、日付ごとに Issue を増やさず「1障害=1 open Issue」とし、タイトルへ日付を入れず最新の本文へ置換する。正常復帰を検知した実行で自動 Close する。PR では `npm run test:alert-lifecycle` がこの契約を検査する。PSI・GSC URL Inspection・Cloudflare の生 snapshot は `npm run state:snapshots:prune` でそれぞれ最新 1・7・30 件に限定し、`history.csv`、`LATEST`、queue、台帳は削除しない。

**アラート workflow は自分のラベルを同じ step で ensure する** (`gh label create <name> --force 2>/dev/null || true` → `gh issue create`)。ラベルが未登録だと `gh issue create` が `could not add label` で落ち、**通知が 1 度も飛ばない**。2026-08-12 に `rakuten-alert` 未登録でこれが起き、楽天同期が 9 日間死んでいたことを誰も知らなかった (ログの最終行も真因ではなくラベルエラーになり原因を隠す)。機械検査は `.claude/scripts/lib/__tests__/alert-issue-lifecycle.test.cjs` が workflow を glob で走査して行う。

### 判定フロー

```
新規記録を保存したい
  ↓
未完了の行動か？
  ├─ YES → .claude/todo/ の該当バックログ
  └─ NO
      ↓
PR で close される単発タスクか？
  ├─ YES → Issues (enhancement / bug)
  └─ NO → 自動 cron で生成される閾値違反アラートか？
          ├─ YES → Issues (auto-generated + *-alert)
          └─ NO → 恒久判断は既存SSOT、記録と定期履歴は data/<取得元>/、エージェント運用の状態は .claude/state/
```

## 改善施策の記録構造 (active 一覧 + 詳細履歴)

improvement 系スキル (gsc / ga4 / adsense / affiliate / cloudflare-cost / psi / sns-metrics) は以下の責務で記録する:

| 場所 | 内容 |
|---|---|
| `.claude/todo/improvements.md` | active 施策の一覧 (6列の簡易表)。pending / in-progress / effect-pending と Tier + 期日を管理し、効果判定後は行を削除する。**TODO 真実源** |
| `data/improvement/<metric>-improvement/improvement-log.md` | agent 用詳細ログ。検証コマンド・仮説・期日・URL inspection 結果など、agent が深掘り参照する詳細 |

人間は `.claude/todo/improvements.md` を読み、agent (*-improvement / weekly-review) は両方を読む。

### バックログ・改善・計画・定期観測のライフサイクル

4 層は同じ仕事を複製せず、次の責務で分ける。

| 層 | 入れるもの | 完了・引き渡し |
|---|---|---|
| `backlog.md` | 一度だけ実行し、決定的な gate で完了を判定できる実装・不具合是正・移行・意思決定 | gate が通ったらカードを削除する。公開後の効果観測が必要なら、削除と同じ作業単位で `improvements.md` の別 ID へ引き渡す |
| `improvements.md` | 仮説、対象、baseline、指標、観測期限を持つ active 施策。実装前は `pending`、実行中は `in-progress`、変更が完了して観測だけなら `effect/pending` | 証拠に基づく効果判定を詳細ログへ残し、active 行を削除する |
| `annual.md` | 時期が来ないと着手できないカード (`[待ち:時期]`・`[期日:]` = 再開日)。月見出しの下にカード構文で置く | 期日が来た週・月の計画が拾い、実行するか backlog へ戻す。期日を過ぎて残れば検査が警告する |
| `monthly.md` / `weekly.md` | その月・週に扱う既存 ID、重点、容量配分。backlog と annual の `[期日:]` がその期間に入るカードを必ず載せる | 毎回上書きする計画ビュー。カード本文、status、完了条件を複製しない |
| workflow / skill + `data/<取得元>/` | 週次・月次・四半期の取得、監査、再計算と最新の機械状態 | 正常時は TODO を作らない。失敗・閾値違反・人の判断が必要な時だけ Issue または TODO を起票する |

判断の境界は次のとおり。

1. 「来週また測る」「母数が成熟するまで待つ」は未完了実装ではない。変更と計測契約が完成していれば、
   backlog を閉じて `effect/pending` へ移す。観測だけの `effect/pending` は active の上限 (DG080) に数えない。
   backlog に `[待ち:観測]` のカードが残っていれば検査が止める。
2. 公開、R2 の正本の上書き、ASP 操作、GA4 管理設定などの承認待ちは観測ではない。実行が未完了なので backlog に残し、
   `[待ち:承認]` を付けて、承認対象と完了 gate を明記する。承認は週次レビューの「承認待ちの一覧」でまとめて取る。
   作り直せる生成物の R2 への push と検査・再生成の workflow の起動は承認が要らないので、待ちにしない
   (線引きは `todo-standards.md` §7)。
3. 週次・月次計画は優先順位を選ぶだけで、タスクの正典にならない。参照 ID のない独自タスクやカード構文を置かない。
4. 反復する正常運用を `[種類:定期]` の backlog カードにしない。schedule は workflow / skill、今週の実行枠は
   weekly、結果は `data/<取得元>/` が持つ。
5. 「◯月◯日以降に着手する」「◯◯が公表されたら取り込む」は backlog ではなく `annual.md` に置く (`[待ち:時期]`)。
   backlog は、いま着手できるカードと、承認・判断・ログインを待つカードだけにする。
6. backlog と improvements に同じ ID を同時に置かない。引き渡し先は別 ID にし、元カードの ledger evidence または
   詳細ログから相互参照する。

## frontmatter規約

`docs/00_プロジェクト管理/`、`docs/01_技術設計/`、`docs/02_実装計画/`、
`.claude/todo/`のMarkdownには、少なくとも次の4項目を付ける。

```yaml
---
title: 文書名
type: strategy | technical-design | implementation-spec | monthly-plan | ...
status: active
updated: 2026-MM-DD
---
```

許可statusは`active`、`adopted`、`draft`、`in-progress`。
`completed`、`archived`、`deprecated`、`obsolete`、`retired`、`superseded`になった文書は
残置せず削除する。月次は`month`、週次は`week`、activeな実装計画は`related_backlog`も必須。

`updated`は内容を実際に確認・変更した日だけ更新する。検査を通す目的の機械的な日付更新は禁止する。

## TODOの作成契約 (カード構文の正典は `.claude/rules/todo-standards.md`)

- 起票・変更・統合・見送り・完了は `npm run backlog -- …` で書く（`todo-standards.md` §7）。
- IDは英大文字・数字・ハイフンで一意にする（`### [ID] タイトル`）。
- improvements (改善バックログ) は6列（ID、タイトル、Status、Due、Owner、Metric）を維持する。
- backlog のカードは tier セクション（🔴🟡🟢🟣）の中に置き、`タグ:` 行（カテゴリ/種類/実行/検証/起票/期日）を付ける。タグ無しは分類待ちとして検査が集計する。
- 実行中のカードには完了条件を本文に付ける。外部変更や破壊的操作には停止条件・禁止・承認境界も付ける。作業中は `[進行中]` を立てる。
- 月次・週次計画はカードのIDを参照し、タグや詳細を複製しない。
- 領域と構え: 優先順位の正典は領域の台帳 `data/business/domain-stances.json` (構えの考え方は `docs/00_プロジェクト管理/02_事業戦略.md` §5)。backlog の `[領域:]`・月次 `focus_domains`・週次 Must の整合は `strategy-lanes.cjs` が DG073〜078 で検査する (管理画面 `/strategy/lanes`)。
- 完了・撤退・supersededはカードまたは行を削除し、Git履歴へ委ねる。
- カードには未完了の行動だけを書く。済んだ作業の経緯 (何日に何をした・どのコミットで入れた) は書かず、「済み」は 1 行の要約に留める。backlog.md が 1 ファイルの上限 (1 MiB) の 9 割を超えると DG085、1 枚が 8KB を超えると DG086 が警告する (`docs-governance.json` の `todo.sizeBudget`)。上限を超えると、起票した人だけでなく作業ツリー全体のコミットが止まる。

## 整理・削除契約

1. ファイルのconsumerと参照元を`rg`とリンクチェッカーで確認する。
2. 未完了策をTODOへ具体化する。
3. 恒久判断を既存の戦略・rule・READMEへ統合する。
4. 定期履歴・監査・レビューが再利用される場合だけ`data/<領域>/`へ移し、カタログに行を足す (手順は`data-storage.md`「置き場を移す手順」)。
5. 生成スクリプト・workflow・skillの旧出力先を同時に変更する。
6. 対象を削除し、INDEXを`npm run docs:fix`で再生成する。
7. `npm run docs:check`を通す。

`archive/`、レビュー保存ディレクトリ、一時handoff文書は作らない。復元は
`git log --diff-filter=D -- <path>`を使う。意味判断なしの自動削除は禁止する。

## 自動化と実行コマンド

| 層 | コマンド・入口 | 責務 |
|---|---|---|
| 自動修正 | `npm run docs:fix` | 生成マーカー内の実装計画INDEXだけを実ファイルから再生成 |
| ローカル検査 | `npm run docs:check` | 構造、frontmatter、固定構成、TODO、INDEX、リンク悪化、docsから削除済みコード(path・npm script・`/skill`)への参照、検査の外に溜まる置き場 (DG087 `apps/*/.claude/`・DG088 `.claude/scripts/` の直下・DG089 `apps/`と`packages/`の README 以外の大文字名の文書) |
| 完全棚卸し | `npm run docs:check:all` | テスト、構造、鮮度、リンク、orphan候補 |
| agent運用 | `/maintain-docs` | 重複、統合先、削除可否を意味レビュー |
| Claude Stop hook | `.claude/hooks/check-docs-on-stop.js` | 文書差分があるturnの終了前に構造・リンクerrorを差し戻す |
| pre-commit | `apps/web/scripts/pre-commit-checks.sh` | 文書関連差分があるcommitを事前検査 |
| PR | `pr-quality-check.yml` | 決定的な構造回帰を拒否 |
| 週次 | 週次レビューの `npm run weekly:audits` (consistency) | 鮮度warningを含めて検査し、異常はレビュー本文の課題へ |

機械契約の変更は`.claude/config/docs-governance.json`、checker、テスト、本規則を同じ差分で更新する。
CIのwarningはPRを止めないが、週次検査では`--fail-on-warn`により要対応とする。

## rules の読み込み条件 (常時読み込み量の上限・2026-09-08)

Claude Code は `CLAUDE.md` と、`.claude/rules/*.md` のうち frontmatter `paths:` を持たないものを
起動時に無条件で context へ載せる (custom subagent にも継承)。2026-09-08 の実測では 41 rule 10,290 行が
毎セッション読まれ、haiku subagent が「Prompt too long (347K > 200K)」で起動できなかった。

- **常時 (paths 無し) は `agent-output-contract.md` と `evidence-based-judgment.md` の 2 本のみ**。合計 (CLAUDE.md 込み) の
  上限は `docs-governance.json` の `alwaysLoadedInstructions.maxTotalLines` (600)。常時への追加はオーナー判断
- **新規 rule は必ず `paths:` を付ける**。glob は「ドメインのコード + `.claude/scripts/<domain>` + `.claude/skills/<domain>/**` +
  `.claude/agents/<owner>.md` + docs 原稿ディレクトリ」を覆う。skill 経由の作業は SKILL.md を Read するので skills を必ず含める
- paths 付き rule は**一致ファイルを Read したときだけ**載る。Write / Bash 直打ち / MCP では発火しないため、
  git push・R2 push・SNS 投稿は `.claude/hooks/pre-bash-safety.js` の advisory が要約を返して補償する
- 機械契約: DG070 (合計・入口の行数上限) / DG071 (paths の glob 固定部分が実在) / DG072 (CLAUDE.md ⇄ rules の参照整合)。
  `npm run docs:check` (pre-commit / PR / Stop hook) で検査する

## rules の一覧 (適用場面と読み込み条件)

2026-11-24 に CLAUDE.md (常時読み込み) から移した (ALWAYS-LOADED-TRIM-01)。rule を足す・消す・改名するときはこの表を
同じ差分で直す。DG072 が、この表と CLAUDE.md のどちらからも参照されない rule と、実在しない rule 名を止める。

| ルール | 適用場面 | 読み込み |
|---|---|---|
| `agent-output-contract.md` | Agent tool 起動時の prompt 設計 (Task Capsule + Output Format) | 常時 |
| `evidence-based-judgment.md` | improvement / 判定系 (effect/* 更新・仕様主張・原因推定)。閾値の SSOT は `packages/ops/src/effect-verdict/thresholds.mjs` | 常時 |
| `coding-standards.md` | TypeScript / React / Next.js コード全般 | apps・packages の ts/tsx |
| `content-type-standards.md` | コンテンツの 4 型 (全コンテンツが参照型・教科書型・論文型・ノウハウ型のどれかに属する。型の約束・宣言・機械の止め・洗い出し) | contents/blog・skills の blog/note/sns/product/content・content-types |
| `blog-quality-standards.md` | ブログ記事の新規作成 / brushup (curiosity gap・図あたり字数・critic 必須) | contents/blog・scripts/blog・skills/blog |
| `blog-data-schema.md` | ブログ data/*.json の統一 schema・3 点セット系譜・wave 命名 | 同上 |
| `blog-svg-chart-standards.md` | ブログ SVG チャート (svg-builder カタログ・サイズ gate) | packages/svg-builder・contents/blog data |
| `chart-image-copy.md` | 4媒体の統計画像内テキスト最小化・冗長説明の再混入防止 | admin型見本・Remotion・svg-builder・画像生成 |
| `sns-content-standards.md` | SNS 投稿 (X/IG/Threads/note) の企画・生成・投稿・計測。管理コンソールは `npm run admin` (skill `/admin-console`) | scripts/sns・skills/sns・apps/remotion・admin |
| `buzz-map-standards.md` | 日本地図×統計のバズカード (型A〜E・spec・カタログ) | remotion buzz-map・skills/sns/buzz-map |
| `analytics-event-standards.md` | GA4 計装イベント追加・変更 (custom dimension 登録台帳) | apps/web/src/lib/analytics |
| `ui-components.md` | UI 実装 (shadcn / melta-ui / ブレイクポイント / page_components) と管理画面 apps/admin の UI 規約 | apps/web の tsx・skills/ui・apps/admin・scripts/admin-ui |
| `chart-component-standards.md` | D3 / shadcn チャートコンポーネントのカタログ・監査 | packages/visualization・components/charts |
| `nextjs-ssg-preservation.md` | layout / page / route 変更 (cookies() 禁止・generateStaticParams と R2 の関係) | apps/web/src/app・middleware |
| `note-image-assets.md` | note 原稿の画像・データ資産の置き場 (派生 PNG を git に置かない・ランキング記事の chart-data.json 契約・PNG 予算) | docs/31・scripts/note・skills/note |
| `ogp-image-standards.md` | OGP / リンクカード / note カバー画像の生成・差分反映 | features/ogp・scripts/ogp・skills/image-prompt |
| `r2-storage-design.md` | snapshot 追加・変更・R2 キー設計・保持ポリシー | packages/r2-storage・skills/db/push-r2 等 |
| `shared-business-policy.md` | 3プロジェクト共通事業方針(HARM)の同期・検証・管理画面表示 (正本はObsidian vault) | .claude/shared-policy・apps/admin/app/strategy/policy |
| `page-quality-standards.md` | ページ肥大化・重複・速度の継続監視 (変更時代表URL/週次全URL、PSI/Cloudflare監視とは別系統) | .claude/scripts/page-quality・apps/admin/app/site/page-audit |
| `data-storage.md` | データの置き場の規則 (DB は `data/`・設定は `config/`・カタログと検査・置き場を移す手順) | .claude/skills・state・todo・docs |
| `gis-data.md` | 国土数値情報 (KSJ) GIS の取り込み・管理 (台帳 geo.ksj-datasets / ライセンス境界) | packages/gis・skills/gis |
| `recorded-measurement-first.md` | ログインが要る計測は週次 (土曜) に Mac が記録し、セッションではブラウザで取りに行かず記録から判断する (hook が止める) | skills/{ads,analytics,management,product,sns,note}・計測/ASP系 agent・scripts/{measurement,ads,note,gsc,kdp}・計測の data |
| `geo-analysis-standards.md` | Geo/GIS 掛け合わせコンテンツ (lineage / 保存則 / canonical / X・note 境界) | app/geo・features/geo-analysis・skills/gis |
| `estat-api.md` | e-Stat API 利用 (年の 4 桁正規化・cdArea 禁止) | packages/estat-api・metrics・skills/estat |
| `unit-semantics-standards.md` | 単位の解釈・換算・検証。正典 `packages/data-configs/src/unit/`、自前のスケール表を書かない | data-configs unit/metrics・skills/db/audit-units |
| `metric-config-standards.md` | metric config 作成・編集 (category 17 軸・形状ゲート・レシピ・公開の多段依存) | data-configs metrics・skills/db/publish-ranking |
| `data-provenance-standards.md` | データ出典・再現性 (provenance 9 点セット・非 e-Stat 投入時必読) | data-configs metrics/provenance・skills/db/audit-provenance |
| `reference-source-standards.md` | 参考文献の private Drive 保全と利用実装仕様書 | scripts/source-vault・docs/02 |
| `theme-catalog-standards.md` | テーマページの指標×チャート統合カタログ (ThemeCatalog SSOT) | data-configs theme-catalog・skills/theme |
| `area-databook-standards.md` | area 県データブック (テンプレ・editorial) | data-configs area-databook・skills/area |
| `survey-linkage-standards.md` | ranking↔統計調査の紐付け (surveys.json / provenance 辞書 / 監査) | packages/ranking survey・skills/db/audit-survey-linkage |
| `survey-content-standards.md` | survey ハブの編集コンテンツ | features/survey・skills/survey |
| `ranking-content-standards.md` | ランキング AI 解説の生成パイプライン (都道府県専用) | packages/ai-content・scripts/ai-content |
| `affiliate-ads-standards.md` | アフィリエイト広告 (vertical ハブ・配置・ASP 運用・計測) と AdSense の配置の規則 | features/ads・scripts/ads・skills/ads |
| `data-pack-standards.md` | データパック (P-01〜P-14) の生成と note 販売 | product-factory の catalog・build・note チャネル・skills/product/build-data-pack |
| `kindle-publishing-standards.md` | Kindle 書籍の生成・検証と KDP 出品 | product-factory の kindle チャネル・scripts/kdp・skills の kindle/kdp |
| `branch-workflow.md` | PR・デプロイ・DB データ反映 (develop→main・skip-ci トークン・main 同期) | .github・.husky・skills/dev/deploy |
| `local-environment.md` | 環境セットアップ・モノレポ構成・頻用コマンド・Windows の罠・browser-use の後片付け (daemon 停止 + タブクローズ) | package.json・turbo.json・dev-server・scripts/note・kdp |
| `docs-vs-issues.md` | 文書作成・配置・整理・削除と docs / skill / state / Issues の使い分け (文書変更時必読) | docs・.claude/todo・skills/management |
| `todo-standards.md` | `.claude/todo` のカード構文・タグ語彙 (doboku-note と共通) | .claude/todo・backlog-lib |
| `backlog-loop.md` | バックログ自動処理ループ (class・completion gate・quarantine) | scripts/backlog-loop・skills/management/process-backlog |
| `skill-code-placement.md` | スクリプト新規作成の置き場 | .claude/scripts・scripts |
| `model-prompting.md` | Claude モデル別の task capsule・effort・委譲設計 | .claude/agents・skills の SKILL.md |
| `critic-review-protocol.md` | critic 系 agent のレビュー共通プロトコル | agents/*-critic・review.md |
| `codex-mcp.md` | Claude Code から codex MCP を呼ぶとき (セカンドオピニオン・画像生成) | skills/blog/generate-blog-images・.mcp.json |

## PR と docs/ の連携

PR で機能改修を行う場合、関連する docs/ ファイル (改善ログ等) を同 PR で更新する規約:

- PR 本文に「対応: `.claude/todo/improvements.md` の `T1-PSI-LCP-02`」のようにファイルとIDを書く
- improvement-log の section の `deployed_at` / `verification_command` を PR 内で更新
- Issue ベースの `Closes #N` フローは `enhancement` ラベルの Issue でのみ使用

## 過去の移行履歴

- 2026-04: `docs/90_課題管理/` 廃止 → GitHub Issues (`enhancement` ラベル)
- 2026-04-21: `docs/03_レビュー/` 廃止 → GitHub Issues (`critical-review` 等ラベル)
- 2026-05-16: GitHub Issues の週次・レビュー系ラベルをファイル運用へ移行。2026-07-15 に現在計画=`.claude/todo/`、agent週次レビュー=skill reference、メトリクス=`.claude/state/metrics/`へ再整理。
- 2026-06-06: `docs/05_改善ログ/` 廃止 → `.claude/todo/improvements.md` に統合 (1 層構造化)
- 2026-06-07: `docs/50_Issues/` 廃止 → 機能・指標バックログ (現 `.claude/todo/backlog.md`) に統合。ui-improvements は対応済みで削除
- 2026-07-30: レビュー保存ディレクトリを廃止。未完了策は `.claude/todo/`、恒久判断は既存SSOT、定期履歴はskill referenceへ統合
- 2026-07-30: 文書ガバナンスを機械契約・checker・pre-commit・PR・週次監査へ配線
- 2026-11-14: skill の `reference/{reviews,audits}/` にあったテーマ・調査・SEO の監査とレビューの全文 41 件を `data/{themes,surveys,seo}/` へ移し、カタログの `GOVERNED` で同じ置き場への新規を止めた。`packages/`・`apps/` に残っていた済みの計画と修正の記録 4 件を消し、DG087〜089 を足した
- 2026-11-14: skill の `reference/reports/` にあった定期レポート 17 件 (SNS の週次 15・競合の定点観測 1・ブログの勝ち要因 1) を `data/{sns,blog}/` へ移し、`GOVERNED` に `reference/reports/` を足した。SNS の週次レポートの workflow は `data/sns/weekly-reports/` だけを書き戻す
