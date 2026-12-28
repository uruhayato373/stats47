# docs ディレクトリ INDEX

> **方針**: 人間が判断する戦略・設計は `docs/`、現在計画とバックログは `.claude/todo/`、計測・改善ログ・レビューなど事業の記録は `data/<取得元>/`、エージェント運用の状態だけ `.claude/state/` に置く (置き場の判断は [`../.claude/rules/data-storage.md`](../.claude/rules/data-storage.md))。レビュー全文は蓄積せず、未完了策を `.claude/todo/`、恒久判断を既存SSOTへ直接反映する。GitHub Issues は (a) PR で close される `enhancement`/`bug`、(b) `auto-generated`の機械アラートのみ残す。詳細: [`../.claude/rules/docs-vs-issues.md`](../.claude/rules/docs-vs-issues.md)
>
> **2026-07-22 更新**: TODO とセッション残タスクは `.claude/todo/` に集約。一時ハンドオフ文書は廃止した。完了・消化済みドキュメントはアーカイブせず削除し、記録は git 履歴に委ねる。
>
> **機械ガード**: 文書変更後は`npm run docs:fix`で生成INDEXを同期し、`npm run docs:check`を通す。
> 許可パス・固定構成は`.claude/config/docs-governance.json`、判断規則は
> [`.claude/rules/docs-vs-issues.md`](../.claude/rules/docs-vs-issues.md)が正典。

## まずここから

| 知りたいこと                                       | 場所                                                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **次に何をやるか (TODO)**                          | `.claude/todo/` — 固定 4 ファイル（backlog、improvements、monthly、weekly）。構文は [`todo-standards.md`](../.claude/rules/todo-standards.md) |
| **前セッションからの残タスク**                     | `.claude/todo/backlog.md` — カードとして起票する                                               |
| 今月・今週の計画                                   | `.claude/todo/monthly.md` `.claude/todo/weekly.md`                                             |
| 収益化の正典                                       | `00_プロジェクト管理/02_事業戦略.md`                                                         |
| ターゲット・ペルソナ                               | [`00_プロジェクト管理/02_事業戦略.md`](00_プロジェクト管理/02_事業戦略.md) |
| SNS 自動化のログイン保持 (Playwright プロファイル) | [`01_技術設計/07_Playwright認証プロファイル.md`](01_技術設計/07_Playwright認証プロファイル.md) |

## 目的から探す（直す場所と確かめ方）

1 つの目的に入口は 1 つ。直したら右の列で確かめる。

| 目的 | 直す場所 (正本) | 確かめ方 |
| --- | --- | --- |
| 戦略・収益の判断を変える | [`02_事業戦略.md`](00_プロジェクト管理/02_事業戦略.md)。領域ごとの構えは `data/business/domain-stances.json` | 管理画面 `/strategy/lanes`・`npm run policy:check` |
| ページの役割・分類・導線を変える | [`03_情報設計.md`](01_技術設計/03_情報設計.md)。見た目は [`04_デザインシステム.md`](01_技術設計/04_デザインシステム.md) | `npm run design-system:check --workspace apps/web`・管理画面 `/site/page-audit` |
| 公開 URL・転送・410 を変える | `apps/web/src/lib/url-policy.ts` と台帳 `data/site/url-history/` | `apps/web/scripts/audit-public-urls.ts` (全 URL の検査。結果は `data/site/url-audit.json`) |
| 日々の作業を選ぶ・記録する | `.claude/todo/`。構文は [`todo-standards.md`](../.claude/rules/todo-standards.md) | `npm run backlog:next`・管理画面 `/plan/status` |
| アクセスの増減を調べる | 記録は `data/gsc/`・`data/ga4/`、結論は `data/reviews/analyses/` | 管理画面 `/site/page-audit?tab=decline`・`/plan/reviews/analyses?q=<原票ID・URL・指標>` |
| 計測を取り直す | [`recorded-measurement-first.md`](../.claude/rules/recorded-measurement-first.md) | `npm run weekly:collect`・管理画面 `/ops/quality` (監査ごとの日付・担当・作り直し方) |
| 障害・CI の失敗に対応する | [`.github/workflows/README.md`](../.github/workflows/README.md)・[`05_エラーハンドリング.md`](01_技術設計/05_エラーハンドリング.md) | 管理画面 `/ops/workflows`・`npm run weekly:audits -- --only ci-health` |

## 01\_技術設計/ の固定構成

```
01_技術設計/
├── 01_システムアーキテクチャ.md
├── 03_情報設計.md
├── 04_デザインシステム.md
├── 05_エラーハンドリング.md
├── 06_自動化インベントリ.md
└── 07_Playwright認証プロファイル.md
```

設計判断はこの6文書へ統合 (データの置き場の正本は文書でなく、機械の台帳 `config/datasets.mjs` と `r2-key-classes.ts`。`.claude/rules/data-storage.md`)する。実装に密結合するコマンド、schema、component API、運用手順はコード近傍の README または `.claude/rules/` を正典とし、技術設計へ複製しない。

## ドキュメント分類

| ディレクトリ           | 役割                                                                                                                                            | 運用                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `.claude/todo/` (docs の外) | **TODO と現在計画の単一入口**                                                                                                              | 固定 4 ファイル。完了は削除、月次・週次計画は上書き (`.claude/rules/todo-standards.md`)            |
| `00_プロジェクト管理/` | プロジェクトの基盤文書（定義・収益化・マーケ・ペルソナ）                                                                                        | 固定 2 ファイル。内容更新のみ・新規ファイル追加禁止                                                 |
| `01_技術設計/`         | システム・データ・情報・UI・エラー・自動化・認証の横断設計                                                                                      | 上記6ファイル固定。新規ファイルではなく既存文書へ統合                                               |
| `02_実装計画/`         | 戦略・領域別実行計画                                                                                                                            | 連番ファイルのみのフラット構成。完了・superseded は git 履歴へ                                      |
| `10_SNS戦略/`          | SNS コンテンツ設計 (実行規約の正典は `.claude/rules/sns-content-standards.md`)                                                                  | 内容更新が中心                                                                                      |
| `30_note記事企画/`     | note 記事の企画・戦略 (+ backlog)。チャート無しのアイデア段階                                                                                   | 蓄積                                                                                                |
| `31_note記事原稿/`     | note 記事を編集する**作業場** (git は README だけを追跡する)。本文・画像の正本は R2、所在と SHA は `data/note/articles.json`                    | `npm run note:article -- checkout / save` で取り出して戻す                                          |

ブログ記事の公開待ち原稿は docs/ ではなく `contents/blog/` に置く (R2 が正典。公開すると CI が消す outbox。2026-10-08 に docs/ から移した)。

## 00\_プロジェクト管理/ の固定構成

```
00_プロジェクト管理/
├── 01_プロジェクト定義.md
└── 02_事業戦略.md
```

戦略文書はこの 2 ファイルに統合管理。日付サフィックス付きファイル (`-YYYY-MM-DD.md`) は禁止。更新は同名ファイルへの上書きで行う。

## 置き場と運用の決まり

置き場の判断 (docs/ と `.claude/` と Issues)・新規記録の追加先・削除の lifecycle・やってはいけないことは
[`../.claude/rules/docs-vs-issues.md`](../.claude/rules/docs-vs-issues.md) と CLAUDE.md「作業の節目で記録する」が正典で、ここには写さない
(2026-12-13 に写しを削除した。DOCS-CONSOLIDATION-2026-12)。

## docs 外のドキュメント

コードに密結合するドキュメントは、対象の隣に README.md として配置する。

| ドキュメント              | 配置先                                                                        |
| ------------------------- | ----------------------------------------------------------------------------- |
| データの置き場 (完全DBレス) | `.claude/rules/data-storage.md`                                            |
| R2 ストレージ             | `packages/r2-storage/README.md` / `packages/r2-storage/src/scripts/README.md` |
| CI/CD・デプロイ           | `.github/workflows/README.md`                                                 |
| Pre-commit フック         | `.husky/README.md`                                                            |
| 各 feature の設計         | `apps/*/src/features/*/README.md`                                             |

## frontmatter 規約

`00_プロジェクト管理`、`01_技術設計`、`02_実装計画`、`todo`は
`title`、`type`、`status`、`updated`を必須とする。

```yaml
---
title: 文書名
type: strategy | technical-design | implementation-spec | monthly-plan | ...
status: active
updated: 2026-MM-DD
---
```

完了・廃止状態の文書は残さない。月次の`month`、週次の`week`、activeな実装計画の
`related_backlog`など種別固有fieldと詳細は
[`../.claude/rules/docs-vs-issues.md`](../.claude/rules/docs-vs-issues.md)を参照する。

## 自動検査

```bash
npm run docs:report     # error・warningを機械可読JSONで確認
npm run docs:fix        # 実装計画INDEXの生成範囲だけを同期
npm run docs:check      # 構造 + 新規リンク切れ
npm run docs:check:all  # テスト + 鮮度 + orphan候補を含む完全棚卸し
```

文書関連差分はpre-commitとPRでも検査される。週次監査は鮮度超過を通知するが、
内容統合・削除は`/maintain-docs`が証拠を確認して判断する。
