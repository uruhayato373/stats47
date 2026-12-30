# search

MiniSearch + `Intl.Segmenter` によるサーバー側の全文検索。

## アーキテクチャ

```
/search?q=…&type=…（URL が検索語と絞り込みの正本）
  └─► app/search/page.tsx が URL を読み searchDocumentsServer() で検索
      └─► SearchPageClient は結果を描き、操作では buildSearchUrl() の URL へ進むだけ
```

直接開いたとき・絞り込み・戻る・進むは同じ経路を通る。ブラウザ側では検索しない。
インデックスはビルド時に `public/search-index.json`、絞り込みの選択肢は `public/search-index-meta.json` に生成し、サーバーが読む。
インデックスは記事の数だけ大きくなるので Worker に同梱せず、静的アセット (ASSETS binding) から読む。`import`・`require` に戻すと Worker が Cloudflare の上限 64MiB を超えて配備できない (2026-12-30)。

## 検索対象

| type | 対象 |
|---|---|
| `ranking` | ランキング項目（title, description） |
| `municipality-ranking` | 市区町村ランキング |
| `blog` | ブログ記事 |

種類・カテゴリを指定しない検索では、地方財政講座の語句や読みと一致すると、関連講へのリンクを見出しに添える（`lib/finance-guide-result.ts`）。ランキング・記事の検索件数には含めない。

検索語は `lib/search-intent.ts` が「統計の語・地名・地域の単位・年」に分ける。ランキングは全地域の値を持つので、地名は題に無くても満たすとみなす。
言い換え (`SPELLINGS`・`STATISTICAL_NAMES`) を足すときは、`lib/__tests__/search-fixed-queries.test.ts` に検索語を足して上位 3 件を固定する。
年は絞り込みに使わない (年は各ランキングのページで選ぶ)。

## 主要ファイル

| ファイル | 役割 |
|---|---|
| `lib/search-intent.ts` | 検索語の分解と言い換え |
| `lib/search-core.ts` | 重み・足切り・並べ順・0 件のときの近い結果 |
| `lib/search-areas.ts` | 地名から県・市区町村のページを引く (サーバーだけ) |
| `lib/search-server.ts` | MiniSearch のロードと `searchDocumentsServer()` 関数 |
| `lib/search-url.ts` | 絞り込みの型と、検索語・絞り込みから URL を作る関数 |
| `lib/tokenize.ts` | `Intl.Segmenter` による日本語分かち書き |
| `types/search.types.ts` | `SearchDocument`, `SearchResult`, `SearchOptions` 等の型定義 |
| `components/` | `SearchInput`, `SearchFilters`, `SearchResults` |
| `HeroSearch.tsx` | トップページ用の検索バー |

## インデックス構造（SearchDocument）

```typescript
interface SearchDocument {
  id: string;
  title: string;
  description: string;
  type: "ranking" | "blog";
  url: string;
  category?: string;
  subcategory?: string;
  categoryKey?: string;
  subcategoryKey?: string;
  publishedAt?: string;
  updatedAt?: string;
}
```

## 検索設定

- `boost: { title: 3 }` — タイトル一致を優先
- `fuzzy: 0.2` — 編集距離によるtypo許容
- `prefix: true` — 前方一致（「人口」→「人口密度」）
