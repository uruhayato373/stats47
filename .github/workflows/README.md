# CI/CD ガイド

## ワークフロー

workflow の一覧(名前・目的・起動条件・cron・有効/無効・直近の実行・定期実行の健全性)は、`.github/workflows/*.yml` を正本として `npm run ci:workflows` が `.local/ci/workflows.json` に生成し、管理画面 `/ops/workflows` が表示する。ここには一覧を持たない。各 workflow の目的と正典は、yml の冒頭コメントを読む。追加・変更・削除の手順と方針は [自動化の方針と手順](../../docs/01_技術設計/06_自動化インベントリ.md)。

- ブランチ運用・PR の検査・デプロイの流れ: [`.claude/rules/branch-workflow.md`](../../.claude/rules/branch-workflow.md)。PR の検査は `pr-quality-check.yml`、本番デプロイは `deploy-workers.yml`、依存と静的解析の検査は `security-scan.yml`
- 品質ゲートの基準・閾値: `.claude/config/quality-gates.json`
- アラート Issue の契約: [`.claude/rules/docs-vs-issues.md`](../../.claude/rules/docs-vs-issues.md)

## GitHub Actions の設定値

リポジトリ設定（Settings → Secrets and variables → Actions）で以下を設定：

認証情報・トークン・秘密鍵だけを Secrets に置き、公開識別子・URL・バケット名は
Repository Variables に置く。Workflow では前者を `secrets.*`、後者を `vars.*` で参照する。


| Secret                    | 用途                                                                                                                                                            | 形式                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `BING_WEBMASTER_API_KEY` | Bing Webmaster Tools の週次検索表示・クリックと対象ページの順位 | 任意。GA4 の取得ステップだけで参照し、未設定時は検索実績だけ欠測。API キーはユーザー単位のため [権限の範囲](https://learn.microsoft.com/bingwebmaster/getting-access) を確認する |
| `CLOUDFLARE_API_TOKEN`       | Cloudflareデプロイ認証                                                                                                                                          | 40文字の英数字（Workers Scripts と R2 の編集権限が必要。デプロイは D1 を使わないので D1 の編集権限は要らない） |
| `AUTH_SECRET`                | NextAuth認証シークレット                                                                                                                                        | 32文字以上のランダム文字列                                |
| `WORKER_CACHE_PURGE_SECRET`  | R2公開後にWorkers Cacheを全体/tag purgeする内部APIのBearer認証。deploy時に同名Worker secretへ同期する                                                           | `openssl rand -hex 32`。Variable やログへ出さない         |
| `CLAUDE_CODE_OAUTH_TOKEN`    | `backlog-loop-daily.yml` の Claude Code 認証。ローカルで `claude setup-token` を実行して発行し、Repository Secret に登録する | OAuth token。Variable やログへ出さない                    |
| `GEMINI_API_KEY`              | ranking ai-content 日次生成。**課金無効の専用 Google AI Studio project** から発行する | API key。Variable・URL・ログへ出さない |

### Repository Variables

| Variable                          | 用途                                      |
| --------------------------------- | ----------------------------------------- |
| `CLOUDFLARE_ACCOUNT_ID`           | Cloudflareアカウント識別                  |
| `CLOUDFLARE_ZONE_ID`              | CDN purge対象zone                         |
| `CLOUDFLARE_R2_BUCKET_NAME`       | R2バケット名                              |
| `GA4_PROPERTY_ID`                 | GA4 property識別                          |
| `GOOGLE_ADSENSE_ACCOUNT_ID`       | AdSense account assert                    |
| `GOOGLE_ADSENSE_CLIENT_ID`        | AdSense OAuth client識別子                |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID`   | Instagram Graph APIのbusiness account識別 |
| `NEXT_PUBLIC_ESTAT_APP_ID`        | e-Stat API アプリケーションID             |
| `NEXT_PUBLIC_BASE_URL_PRODUCTION` | 本番環境URL（例: https://stats47.jp）     |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`   | 本番環境 Google Analytics測定ID           |
| `GEMINI_TEXT_MODEL`               | ranking ai-content の pinned text model。未設定は `gemini-3.7-flash`。提供終了時だけ preflight の候補を人が確認して更新 |

移行中の `CLOUDFLARE_ZONE_ID` / `INSTAGRAM_BUSINESS_ACCOUNT_ID` /
`GOOGLE_ADSENSE_CLIENT_ID` だけは、Variable 未登録時に同名の旧Secretへフォールバックする。
正しいVariable登録後に旧Secretとフォールバックを削除する。

### オプション

| Secret                                  | 用途                                                                                                                                                                                                                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CODECOV_TOKEN`                         | カバレッジアップロード（オプション）                                                                                                                                                                                                                                                       |
| `SLACK_WEBHOOK_URL`                     | Slack通知（オプション）                                                                                                                                                                                                                                                                    |
| `GOOGLE_ADMIN_SERVICE_ACCOUNT_KEY_JSON` | GA4 custom dimension 作成用の `analytics.edit` サービスアカウント鍵。**Environment `google-admin-production` の secret** として登録し、`google-admin-settings.yml` の `apply` job だけが参照する（required reviewer 承認が要る・人間工程）。正典: `.claude/scripts/google-admin/README.md` |

`CLAUDE_CODE_OAUTH_TOKEN` が未登録または失効している場合、生成対象がある日次 routine は
生成工程の前で hard fail する。対象あり生成0件を success にしないための必須認証である。


## トラブルシューティング

### CI失敗時の対処

#### 型エラー（Type Check失敗）

```bash
# ローカルで型チェックを実行
npx tsc --noEmit --skipLibCheck
```

**よくある原因**:

- 型定義の不一致
- importパスの誤り
- 未定義の型を使用

#### Lintエラー（ESLint失敗）

```bash
# ローカルでLintを実行
npm run lint

# 自動修正可能なエラーを修正 (直したいワークスペースで)
npm run lint --workspace apps/web -- --fix
```

**よくある原因**:

- コーディング規約違反
- 未使用の変数やimport
- console.logの残存

#### テスト失敗

```bash
# ローカルでテストを実行
npm run test:run

# カバレッジ付きでテスト
npm run test:coverage
```

**よくある原因**:

- 変更により既存のテストが壊れた
- 新しいコードにテストが不足
- モックの設定ミス

#### ビルドエラー

```bash
# ローカルでビルドを実行
npm run build

# Workers用ビルド
npm run workers:build
```

**よくある原因**:

- 環境変数の不足
- 依存関係の問題
- Next.jsの設定ミス

### デプロイエラー

#### Cloudflare認証エラー

**エラーメッセージ**: `❌ 認証失敗: Cloudflare APIトークンが無効または権限が不足しています`

**解決方法**:

1. Cloudflare Dashboard > My Profile > API Tokens で新しいトークンを作成
2. 以下の権限を設定:
   - Account - Workers Scripts - Read
   - Account - Workers Scripts - Edit
   - Account - Account - Read
   - Account - R2 - Edit
3. GitHub Settings > Secrets で `CLOUDFLARE_API_TOKEN` を更新

D1 の編集権限は要らない。`apps/web/wrangler.toml` は D1 の binding を持たず、`.github/` と各 `package.json` の scripts に
`wrangler d1` の呼び出しは見つからない (2026-11-14 に検索)。
同じトークンを使う日次の使用量監視 (`cloudflare-usage-daily.yml` の `.claude/scripts/cloudflare/fetch-usage.mjs`) は
D1 の使用量を GraphQL Analytics API で読むので、トークンを作り直すときは、このスクリプトの冒頭に書いてある読み取り権限
(Account Analytics・Workers Scripts・D1 の Read) も付ける。

#### API Token形式エラー

**エラーメッセージ**: `⚠️ 警告: APIトークンの形式が期待と異なります`

**確認事項**:

- API Tokenは40文字の英数字、ハイフン、アンダースコアであること
- Account IDは32文字の16進数であること

#### ビルド検証エラー

**エラーメッセージ**: `.open-next/` ディレクトリが見つからない

**解決方法**:

```bash
# ローカルでビルドを確認
npm run workers:build
ls -la .open-next/
```

### キャッシュクリア

GitHub Actionsのキャッシュが古い場合:

```yaml
# ワークフローファイルでキャッシュキーを変更
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'
```

または、GitHub Actions画面から「Re-run all jobs」で再実行。

### 手動実行

以下のワークフローは手動実行可能（`workflow_dispatch`）:

- Security Scan
- Regenerate Blog SVGs（R2反映は `dry_run=false` を明示）

**実行方法**:

1. GitHub > Actions > 対象ワークフロー選択
2. 「Run workflow」ボタンをクリック
3. ブランチを選択して実行
