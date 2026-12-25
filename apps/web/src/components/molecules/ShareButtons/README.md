# ShareButtons

SNSシェアボタンとURLコピー機能を提供するコンポーネント。X (Twitter)、Facebook、LINE、はてなブックマークへのシェアと、クリップボードへのURLコピー機能を提供します。

## 使い方

```tsx
import { ShareButtons } from "@/components/molecules/ShareButtons";

// 基本的な使い方（現在のURLを使用）
<ShareButtons title="統計データのページ" />

// カスタムURLを指定
<ShareButtons 
  title="統計データのページ" 
  url="https://example.com/page" 
/>

// prominentバリアントを使用
<ShareButtons 
  title="統計データのページ" 
  variant="prominent" 
/>

// ページ見出し付近では「共有」1ボタンのメニューにまとめる
<ShareButtons title="統計データのページ" variant="menu" />

// 統計のページでは、いま出ている年・単位と元の統計名を渡すと「出典つきでコピー」が出る
<ShareButtons title="総人口" variant="menu" citation={{ title: "総人口", scope: "47都道府県", yearName: "2024年", unit: "人", sourceNames: ["人口推計"] }} />
```

## ディレクトリ構造

このコンポーネントは**コロケーション原則**に基づいて設計されています。関連するコードはすべて`ShareButtons/`ディレクトリ内に配置されています。

```
ShareButtons/
├── hooks/               # カスタムフック（内部のみ、非公開）
│   ├── use-clipboard.ts
│   └── use-share-url.ts
├── utils/               # ユーティリティ関数（内部のみ、非公開）
│   └── generate-share-links.ts
└── index.tsx            # メインコンポーネント（公開API）
```

## 公開API

`index.tsx`からエクスポートされるもののみが公開APIです。

### コンポーネント

- `ShareButtons` - メインのシェアボタンコンポーネント

### 型

- `ShareButtonsProps` - ShareButtonsのprops型

## 内部実装について

`hooks/`と`utils/`ディレクトリ内の実装は**外部に公開されていません**。これらは内部実装であり、直接インポートしないでください。

外部からは`index.tsx`経由で公開されているAPIのみを使用してください。

## 主な機能

- **SNSシェア**: X (Twitter)、Facebook、LINE、はてなブックマークへのシェアリンクを生成
- **URLコピー**: クリップボードにURLをコピーする機能（コピー成功時に視覚的フィードバックを表示）
- **バリアント**: 共通のURL生成・コピー・計測を使う3つの表示スタイル
  - `menu`: shadcn系の Button と DropdownMenu。「共有」からSNSとリンクコピーを選ぶ
  - `simple`: 控えめなアイコンボタンスタイル（デフォルト）
  - `prominent`: 目立つ色付きボタンスタイル

## Props

- `title: string` - シェアするタイトル（必須）
  - 各SNSのシェアリンクに含まれるテキスト
- `url?: string` - シェアするURL（オプション）
  - 指定しない場合、現在のページのURL（`window.location.href`）が使用されます
- `variant?: "simple" | "prominent" | "menu"` - 表示スタイル（デフォルト: `"simple"`）
  - `simple`: 小さなアイコンボタン、ホバー時に色が変わる
  - `prominent`: 大きな色付きボタン、各SNSのブランドカラーが適用される
