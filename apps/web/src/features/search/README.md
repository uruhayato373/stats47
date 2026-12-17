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

## 検索対象

| type | 対象 |
|---|---|
| `ranking` | ランキング項目（title, description） |
| `municipality-ranking` | 市区町村ランキング |
| `blog` | ブログ記事 |

## 主要ファイル

| ファイル | 役割 |
|---|---|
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
