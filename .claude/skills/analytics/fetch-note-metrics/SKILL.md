---
name: fetch-note-metrics
domain: channel
description: note.com/dashboardから記事別インプレッション・PV・スキ・コメント・売上を期間指定で収集し、カバー監査と突合する。Use when user says "noteメトリクス", "note統計", "note ビュー数取得", "fetch-note-metrics". noteの専用Playwrightプロファイルを使用する読み取り専用CLI。
disable-model-invocation: true
primary_agent: sns-metrics-sync
---

noteの現行ダッシュボードを読み、期間・記事数・合計・カバー状態の照合結果を保存する。
[2026-09-08の公式変更](https://note.com/info/n/n39880d8a9c57)で旧ビューがインプレッションとPVへ
分離されたため、新しい値はschemaVersion 2として旧`views`と分ける。旧形式へ別名で保存しない。

## 前提

- 取得は週次の取得 `npm run weekly:collect` (`scripts/scheduled/weekly-saturday.sh`。土曜の週次レビューの最初に手で回す) の 2 段目 (`scripts/scheduled/fetch-note-metrics.sh`) が行う。セッションでは `data/note/dashboard/latest.json` を読み、
  このスキルはオーナーが会話で頼んだときだけ動かす (読むための実行は hook が止める。`.claude/rules/recorded-measurement-first.md`)。
- noteの専用プロファイル`.local/playwright-note-profile`にstats47のログインがあること (`note-session.mjs`の`launchContext`が保存済みセッションを取り込んで開き、`current_user`を照合する)。browser-useとオーナーのChromeは使わない。
- 未ログインなら何も読まずに止まり、入り直しのコマンド`node packages/ops/src/measurement/refresh-session.mjs note`を`issues`に出す。CLIの中からパスワードは入れない。
- `launch-note-cdp.mjs`を起動している間は専用プロファイルを二重に開けない。先にそちらを閉じる。
- アカウント設定画面の`note ID === stats47`と全記事URLの帰属を照合する。不一致なら取得を止める。
- カバー突合には24時間以内の全量監査結果が必要。未設定があっても監査の取得範囲が完全なら利用できる。

## 実行

```bash
# 最初にカバー状態を更新（exit 1=未設定/集合差分、2=取得不完全）
npm run note:covers:audit
# JSTの昨日までの28日間。上の未設定exit 1でこの計測を止めない。
npm run note:metrics:fetch
# 同じ日付の再取得、実験の変更前後14日など
npm run note:metrics:fetch -- --start 2026-08-15 --end 2026-09-11
# 取得・突合ロジックのテスト
npm run note:metrics:test
```

旧入口`bash .claude/scripts/note/fetch-note-metrics.sh`も新CLIへ委譲する。
`--output-dir PATH`と`--cover-audit PATH`で保存先・監査入力を指定できる。
デフォルトProfile以外を使う必要がある場合のみ`--profile NAME`を指定する。帰属チェックは省略できない。

## 収集と検証

1. stats47を確認して`https://note.com/dashboard`のカスタム期間を開く。
2. URLと可視の選択期間、JST、記事/サマリー集計時刻を照合する。当日・未来日・2021-05-01より前を拒否する。
3. `記事一覧`テーブルだけを読み、ヘッダー名で5指標を対応付ける。列変更・空欄・未知表記は失敗にする。
   桁区切りを除いて数値化する。現行UIの`-`は実測0、存在しない行は欠測として分離する。
4. 「もっとみる」を終端まで開く。読み込み中の一時消失後は再表示を確認して継続する。
   取得の重複・停止・上限到達を成功扱いしない。
5. 公開記事カタログと突合し、未登録・欠落・公開状態の差分を残す。
   行合計は画面のインプレッション/PV/スキ/コメントと一致させる。
   全体売上には記事以外も含むため、`totals.salesJpy`は記事行合計、`dashboardTotals.salesJpy`は別保存する。
6. 最新カバー監査と記事IDで結合し、表示量順の棚卸し一覧を生成する。
   比較に必要な値や画像が未取得なら候補にしない。`baselineEligible`は全期間公開・表示ありの粗い条件であり、
   実験への割当・母数充足・他施策の除外を済ませた意味ではない。

集計定義・確定時刻は[公式ヘルプ](https://www.help-note.com/hc/ja/articles/360010324194)、
記事一覧は[公式ヘルプ](https://www.help-note.com/hc/ja/articles/61982766676121)を参照する。
カバーの指標・比較契約は[`note戦略.md`](../../../../../docs/30_note記事企画/note戦略.md#カバー改善のkpiと比較方法)が正典。
PV/インプレッションをカバーCTRにしない。流入元別PV・記事内クリック・読了はこのCLIでは未取得。

## 出力

`data/note/dashboard/`へatomic保存する。

| ファイル | 内容 |
|---|---|
| `<開始日>_<終了日>_<取得時刻>.json` | 取得ごとのschemaVersion 2履歴。期間、集計時刻、articles、totals、coverage、issues、raw DOM値 |
| `latest.json` | 最新の取得試行。失敗でも更新して古い成功を最新に見せない |
| `cover-metrics-latest.json` | カバー×新指標の棚卸し。未設定/既存見直し/要調査、記事別欠測を明示 |
| `cover-metrics-latest.csv` | 全公開記事の確認用一覧。実測0は0、欠測は空欄。計測状態列で区別 |

**終了コード**: `0`=計測とカバー突合が完全、`2`=不完全またはエラー。exit 2だけでログイン切れと決めず、`issues`を見る。

一覧の欠落だけが残り、全ページ終端と合計一致を確認できた場合、取得済みの記事は棚卸しに利用する。
ただし全体は`incomplete`のまま、欠落記事は`metricsAvailability: missing_period_row`、指標`null`、
`baselineEligible: false`にする。期間を広げて表示されても元の期間を0埋めしない。
列・帰属・合計・鮮度に異常がある場合は、突合一覧を比較に利用しない。

## 終了時クリーンアップ

CLIは自分が開いたPlaywright contextだけを閉じ、専用プロファイルのキャッシュを削除する (Cookieは残す)。
他のtaskのdaemonやユーザーのChromeタブには触れない。

## ログイン切れ

`collection_failed`の理由が`未ログイン`・`login_required`・アカウント確認タイムアウトなら、`node packages/ops/src/measurement/refresh-session.mjs note`で入り直してから再実行する。
`human_required`と出たとき・ログイン自体が切れているときは、オーナーが`npm run auth:recover -- note`を実行し、開いたブラウザでログインする。
`別アカウント`と出たら再実行せず、専用プロファイルのログインをオーナーが確認する。

週次 (土曜) の無人収集は Mac の`measurement-collect-local.sh`から同じCLIを呼ぶ (2026-10-20 に CI から移した)。専用note profileの
storageStateを一時Playwright contextへ読み込み、account/期間/全件ゲートをそのまま適用する。
生データ・不完全な試行は暗号化private R2、gitには固定コードの成否だけを保存する。セッションはMacの専用profileだけが持つ。
認証更新は`node packages/ops/src/measurement/refresh-session.mjs note` (人の操作が要るときは`npm run auth:recover -- note`)。詳細は
[`Playwright認証プロファイル`](../../../../../docs/01_技術設計/07_Playwright認証プロファイル.md#macでの認証付き計測)。
実験の開始は自動登録しない。
