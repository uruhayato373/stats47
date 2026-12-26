# apps/web/scripts

公開アプリの入力を作る・確かめる CLI の置き場。**1 本ずつの目的と引数は、各ファイルの冒頭の説明が正本**で、ここには一覧を写さない
(写した一覧は古くなる。2026-12-25 に D1 時代の説明を消した)。データの置き場は `.claude/rules/data-storage.md`。

## 目的から探す

| 目的 | スクリプト | 書き込み先 |
|---|---|---|
| 公開 URL を全件検査する | `audit-public-urls.ts` | `data/site/url-audit.json` (`--write` のときだけ) |
| 公開データの契約を検査する | `audit-public-data-contract.ts` (`npm run audit:public-data-contract`) | 引数で渡した JSON |
| サイトマップ・公開キーの一覧を作り直す | `generate-known-ranking-keys.ts`・`generate-known-tag-keys.ts`・`generate-sitemap-blog-entries.ts` | `packages/ranking/src/config/`・`apps/web/src/config/` の生成物 |
| 検索の索引を作る | `generate-search-index.ts` (`npm run generate:search-index --workspace apps/web`) | ビルドの入力 |
| R2 へ出す JSON を作る | `export-*-snapshot.ts` | R2 (書き込みは CI だけ) |
| 画像を作る | `generate-ogp-images.ts`・`generate-blog-thumbnails*.ts`・`theme-thumbnails.ts` | R2 (書き込みは CI だけ) |
| 開発サーバーを動かす | `dev-server.ts` (`npm run dev:web`) | なし |
| commit 前の検査 | `pre-commit-checks.sh` (`.husky/README.md`) | なし |

書き込みを伴うものは、既定が確認だけか、`--write` などの明示が要るかをファイル冒頭で確かめてから実行する。

## 公開 URL の全件検査

```bash
npx tsx --tsconfig apps/web/tsconfig.json -r ./packages/ranking/src/scripts/setup-cli.js \
  apps/web/scripts/audit-public-urls.ts --live --write
```

約 1 分。全 URL を正常・是正・未検証に 1 回ずつ数える。是正かリンク切れがあれば終了コード 1、入力やルートの台帳の不備なら 2。
リンクの是正は、孤立・未公開や廃止の行き先・転送経由・次の比較が無い・本文と関連記事の重なり・分野の一覧に無いランキングで、どれも 0 件が基準 (1 件でも増えれば失敗する)。掲載の判定は公開アプリの関数を
そのまま呼ぶ。入力 (公開データ) を読めないときは書かずに止まる。
