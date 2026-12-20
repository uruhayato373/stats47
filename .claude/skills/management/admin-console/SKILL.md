---
name: admin-console
domain: ops
description: 統合メディア管理コンソール (ローカル) を起動する。X/Instagram/note/Kindleの原稿・公開状態、参考文献の展開状況、Geo契約、画像資産、SVG、調査、収益、品質、TODOを横断確認し、SNS下書き本文を編集する。Use when the user wants to open or browse the local admin console (管理画面・メディアコンソール) for content, publishing state, assets, references, revenue, quality or TODO.
primary_agent: sns-metrics-sync
co_agents: [note-manager, kindle-publisher, kdp-operator]
---

全コンテンツ運用とメディア資産を 1 つの localhost 画面で横断管理するコンソール。
画面からSNS下書き本文、noteカバー制作、記事・画像の改善方針、候補画像、目視結果、図の型を保存できる (2026-10-16 オーナー指示)。操作契約は `apps/admin/README.md`「SNSのID台帳」「安全ガード」。
画像生成と公開反映は各 owner agent / skill が担い、候補画像は管理画面からR2へ登録できる。実装は独立 Next.js アプリ **`apps/admin`** (App Router・127.0.0.1 bind 固定。
2026-07-16 に旧 node:http 実装から完全移管)。

## 起動 / 停止

共通事業方針は「戦略」→「共通方針」(`/strategy/policy`) の専用ページで読み取り専用表示する(全画面共通ヘッダーには置かない)。`npm run admin` は起動前に `policy:check` を実行する。正本はObsidian vaultの `.claude/共通事業方針SSOT.md`。正本更新後はObsidian vault側で `npm run policy:sync` を実行して配布版を更新する。画面とagentの参照先は `.claude/shared-policy/`、個別適用は `application.json`。

```bash
npm run admin              # http://127.0.0.1:4747/ (Ctrl-C で停止)
PORT=5000 npm run admin    # ポート変更
```

- **ローカル専用** (127.0.0.1 bind)。デプロイしない。エージェント起動時は `run_in_background: true` + Ready polling。

## 画面

メニューの正本は `data/business/domains.json`。画面の一覧はホーム (`/`) と領域ごとの `/domains/<id>` で見る。ここに複製しない。

ホームの週次判断は `/growth-levers` と同じ入力・計算を使う。収益の比較期間、未取得の扱い、非公開の明細は `apps/admin/README.md` を参照。計測の失敗は原因と対象期間を出し、判定や承認を代行しない。

## API

| メソッド + パス | 機能 |
|---|---|
| `GET /api/posts` `/api/inventory` `/api/limits` `/api/ig-consistency` | SNS 台帳・在庫・残枠・IG 整合 |
| `POST /api/sns-next-week` | 限定実験の次週案。本人が `/channel#next-week` で内容を確認した１件のみ承認予約または見送り |
| `GET /api/assets/summary` | ホームの件数サマリ |
| `GET /api/research/dashboard-catalog` | 公式ダッシュボード研究カタログ + 基本監査結果 (読み取り専用・TTL 60 秒) |
| `GET /api/dashboard/summary` | プロジェクト現況の集約 JSON (state/md ライブ読み・TTL 60 秒、collector は `dashboard-data.mjs`) |
| `GET /api/content` | 4運用チャネルの共通stage・note/Kindle詳細・参考文献12チャネル展開ポートフォリオ・SSOT監査結果 (読み取り専用・TTL 60 秒) |

品質改善の書込APIとR2保存契約は `apps/admin/README.md`「記事・画像の改善管理」。それ以外のAPIは原則GET。従来の例外は `PATCH /api/posts/:id/caption` の下書き本文保存と `PATCH /api/note-covers/:key/production` のカバー制作内容・目視確認。
許可範囲は `apps/admin/tests/unit/read-only-contract.test.ts` と下書き保存テストで固定する。

## できること

| 操作 | 実装 |
|---|---|
| SNS 素材ギャラリー閲覧 (動画再生・画像) | 投稿IDのR2画像正本を優先。旧Drive画像・動画も表示 |
| caption / 予約日時 / 投稿状態の確認・下書き本文編集 | `/channel/{x,instagram}` と `/channel` |
| Geo role・分析ID・claim metricの確認 | `/channel/x` と `/strategy` |
| 画像資産の所在・欠落状態の確認 | `/channel/image-library` |
| SVG カタログの分類確認 | `/channel/image-library?format=svg` (dark 対応の厳密確認は静的 `build-svg-gallery-tabbed.mjs`) |

## 規約 (正典: `.claude/rules/sns-content-standards.md` §5.5 / `.claude/rules/ogp-image-standards.md`)

- 投稿台帳 SSOT は `data/sns/posts.json`。adminの下書き本文保存と、owner agent/skillの書込は `sns-posts-store.cjs` 経由で行う
- note は `data/note/articles.json` + R2本文。カバーの方針・制作ID・画像は既存note台帳群に統合する。手順は `.claude/scripts/note/catalog/README.md`。Kindleは book-catalog/manuscripts + kdp-listings がSSOT。`/channel/status`用の複製台帳を作らない
- 参考文献展開は `data/source-inventory/` と既存コンテンツSSOTを実行時に突合する派生read model。制作可能単位は12チャネル、context-onlyは補強専用として全件集約し、別台帳・Drive ID・原本/OCR/cropを保持しない
- `npm run audit:content-operations` は duplicate ID、公開証跡、catalog/listings集合差、draft索引孤児、個別制作物のTODO二重登録、参考文献inventoryとmetric/area接続を検査し、errorで失敗する。PRのadmin-qualityはbuild + lint + audit + 参考文献E2Eをblocking実行
- 頻度リミット (§1) は画面の残枠バッジ + 各ガードで enforce
- **R2 の投稿済み動画は30日で自動削除** (`cleanup-r2-sns-videos.yml` weekly)。再投稿したい場合は再レンダー
- IG の予約は 1 日 1 件 (cron 仕様)。同日重複は登録時に拒否される
- 資産列挙は R2 list 不可のため SSOT (sitemap / all.json / note state / archive-manifest) 起点 + HEAD probe

## トラブルシュート

- **動画が再生されない**: R2 に mp4 が無い (30日削除済み or 未 push)。source バッジ (local/r2) を確認
- **X 投稿が 428**: 成功実績が 7 日以上ない → まず dry-run で X の UI 変化を確認してから
- **IG 不整合警告**: schedule JSON と posts.json の diff。`GET /api/ig-consistency` で詳細
- **資産タブが空/欠落**: R2 未生成。該当するowner agent / skillで生成・反映する
- **`Cannot find module './NNNN.js'`**: 起動中devとbuildの出力混在。通常devは `.local/next-admin-dev`、build/startは `.next`、E2Eは `.local/next-e2e` を使う契約。古いプロセスを止めて `npm run admin` で再起動する

## 関連

- 実装: `apps/admin/` (Next.js App Router。app/=画面+API、lib/content-operations/=正規化・監査、README に構成・ガード詳細)
- 共有 collector: `packages/ops/src/media/gallery-collectors.mjs` / SVG 分類: `packages/ops/src/media/svg-classify.mjs`
- CI 静的ギャラリー (collector 共用): `.claude/scripts/ogp/build-image-gallery.mjs` (`--audit` 週次ゲート)
- 台帳ストア (admin外のwriter用): `packages/ops/src/sns/sns-posts-store.cjs`
- R2 削除: `packages/r2-storage/src/scripts/cleanup-posted-sns-videos.ts` + `.github/workflows/cleanup-r2-sns-videos.yml`
- X 投稿: `.claude/skills/sns/publish-x/` / IG cron: `.claude/scripts/instagram/post-from-schedule.cjs`

### 展開候補と未登録素材の整理

`/channel?scope=candidates` で予約前の候補を画像付きで確認する。`origin=new-format` は新しい型の追加企画、`origin=material-import` は既存素材から整理した候補。準備状況と型で絞り込める。
未登録ディレクトリを既存IDに照合・候補登録する入口は `node .claude/scripts/sns/reconcile-materials.mjs --input /tmp/materials.json --report /tmp/plan.json`（既定dry-run、適用は `--apply`）。入力・保全・削除済みの扱いは `apps/admin/README.md`「SNSのID台帳」。
画像・本文・承認・素材の別名は `posts.json` の同じIDに紐付く。確認用プレビューと投稿用画像を区別し、候補整理だけで予約・公開しない。

記事・画像の改善は同じ台帳を使う3ページで管理する。型の見本は `/channel/image-templates`、実画像・元データ・使用先は `/channel/image-library`、記事・投稿の改善は `/channel/quality`。型の見本は上部の型・媒体切替から1型ずつ確認し、画像詳細から共通ナビで同じ確認位置へ戻れる。保存・復元・棚卸し・検査の手順は `apps/admin/README.md`「記事・画像の改善管理」を使う。
