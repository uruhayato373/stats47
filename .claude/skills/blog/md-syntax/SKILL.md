---
name: md-syntax
domain: site
description: ブログ記事で使えるマークダウン記法一覧を表示する。Use when user says "記法一覧", "マークダウン記法", "md記法", "書き方". コールアウト・チャート埋め込み等の独自記法を含む.
primary_agent: blog-editor
---

ブログ記事（`.md` / `.mdx`）で使用できるマークダウン記法の一覧を示す。

## 基本記法（remark-gfm / remark-breaks）

```markdown
## 見出し2
### 見出し3

**太字**　*斜体*　~~打消し線~~　`インラインコード`

- 箇条書き
- 箇条書き

1. 番号付きリスト
2. 番号付きリスト

- [x] チェックボックス（完了）
- [ ] チェックボックス（未完）

[リンクテキスト](URL)

![alt テキスト](画像パス)

---（水平線）
```

## テーブル

> **⚠ 記事内でのマークダウンテーブルは全面禁止 (2026-06-04・例外なし)。** モバイルで読みにくく、本文・チャートとの情報重複が発生しやすいため、記事本文に `| … |` の表を一切置かない。データの提示には SVG チャート（`/generate-article-charts`）、列挙・手順・比較は箇条書き (bullet list)、少量の数値は本文の太字で表現すること。二次元比較がどうしても必要ならグループ化横棒・散布図等の SVG 図にする。`<ranking-table>` コンポーネントも使用禁止（専用ランキングページへの `<source-link>` で導線を確保する）。決定的検査: `quality-gate.mjs` が区切り行 `|---|` の存在を blocker で検出する。正典: `.claude/rules/blog-quality-standards.md`。

```markdown
| 列A | 列B | 列C |
|---|---|---|
| 値1 | 値2 | 値3 |
```

## コードブロック

````markdown
```python
print("hello")
```
````

## 画像（ローカルデータ）

記事スラッグ配下の `data/` フォルダに置いたファイルは `data/` 相対パスで参照できる。

```markdown
![グラフの説明](data/chart.svg)
![画像の説明](data/image.png)
```

## コールアウト（Obsidian / GitHub 互換）

```markdown
> [!NOTE]
> 補足情報・メモ（青）

> [!TIP]
> ヒント・コツ（緑）

> [!WARNING]
> 注意事項（黄/アンバー）

> [!IMPORTANT]
> 重要事項（紫）

> [!CAUTION]
> 警告・危険（赤）
```

## 通常 blockquote

コールアウト記法でない引用はグレーの斜体で表示される。

```markdown
> 引用文
```

## 生 HTML（rehype-raw）

HTML タグをそのまま埋め込める（Tailwind クラスは静的に宣言されているもののみ有効）。

```html
<div class="...">...</div>
<br>
<sup>上付き</sup>
```

## カスタムコンポーネント（rehype-raw で処理）

MDX 不要。HTML カスタムタグとして `react-markdown` の `components` で処理される。

### 広告スロット

記事の**セクション末尾**（次の `##` の直前）に配置する。H2 直下への配置は禁止。

**配置ルール（H2セクション数による）:**

| H2 数 | ad-slot 数 | 推奨配置位置 |
|---|---|---|
| 3 以下 | 1 箇所 | セクション 2 の末尾 |
| 4〜5 | 2 箇所 | セクション 2・4 の末尾 |
| 6 以上 | 3 箇所 | セクション 2・4・6 の末尾 |

「セクション末尾」= そのセクションの最後の非空行と次の `## ` の間。`<data-source>` や `<source-link>` がある場合はその後に配置。まとめ（`## まとめ` 等）セクションには置かない。

```html
<!-- ✅ 正しい配置（セクション末尾） -->
（セクション2の本文...）

<ad-slot></ad-slot>

## 次のセクション見出し
```

```html
<!-- ❌ 禁止パターン（H2直下） -->
## 見出し

<ad-slot></ad-slot>

（本文...）
```

### アフィリエイトバナー（記事内）

記事のテーマと最も関連するセクションの末尾に 1 箇所配置する。`<ad-slot>` と同じセクション末尾には置かず、隣接セクションに配置する。

**category ベース（推奨）:** カテゴリを指定するとコードが適切なバナーを自動解決する。

```html
<affiliate-banner category="labor">
<affiliate-banner category="housing">
<affiliate-banner category="economy">
```

利用可能カテゴリ: `labor` / `housing` / `population` / `economy` / `health` / `energy` / `tourism` / `furusato`

**URL 直書き（直接属性方式・特殊バナー用）:**

```html
<affiliate-banner
  src="https://storage.stats47.jp/app/ads/XXX.png"
  href="https://..."
  tracking="https://..."
  width="300"
  height="250"
  label="バナー説明文">
```

> ⚠ **直接属性方式は台帳登録とセット**: href 直書きのタグは
> 台帳 `affiliate.direct-placements` (直接配置 SSOT) に必ず登録する
> (`/register-affiliate-banner direct`)。未登録タグと PR 表記 (記事冒頭の PR 宣言 + リンク直前 `※PR：`) の
> 漏れは `/audit-affiliate-compliance` が弾く。category ベースは自動配置解決なので台帳不要。

### アフィリエイトテキストリンク（記事内・★自動挿入）

`<affiliate-text index="N">` は**記事の tagKeys から解決済みのテキストリンク**を 1 件描画する。
バナーと違い読了文脈に乗るため、転換はこちらの方が期待できる。

**通常は手動で書かない。** 本文に `<affiliate-text` が 1 つも無い記事には
`injectAffiliateTextLinks` (`apps/web/src/features/blog/components/md-content.tsx`) が
**h2 の 2・4・6 番目の直前に最大 3 本 + 記事末尾に 1 本 = 最大 4 本**を自動挿入する。
`<ad-slot>` と同じ h2 に重なる位置は 1 つ後ろの h2 へずらす。

```html
<!-- 手動で位置を決めたいときだけ書く。1 つでも書くと自動挿入は無効になる -->
<affiliate-text index="0"></affiliate-text>
```

- `index` は解決済み配列の 0 始まり添字。在庫が足りなければ**何も描画されない**（空枠を残さない）
- 描画は `AffiliateTextAdList` で、PR ラベル・`rel="noopener noreferrer sponsored"`・
  GA4 計装 (`affiliate_impression` / `affiliate_click`・`link_position="article-inline"`) が自動で付く
- **href 直書きの属性は用意していない**（自動解決のみ）。よって**台帳登録は不要**。
  もし将来 href 直書きを足す場合は `/audit-affiliate-compliance` の対象なので台帳登録と PR 表記が要る

### データ出典

**記事の出典は本文に書かない (2026-09-25〜)。** ページ末尾の「データ出典」は、図の `source.json`
(と参照先の geo item) から `DataSourceList` が自動で描画する。調査名はサイト内の調査ページへ、
統計表は e-Stat へリンクする。本文に `## データ出典` 節を書くと `quality-gate.mjs` が blocker で止める。

- 出典は図の `source.json` に記録する (`rankingKey` / `statsDataId` / `sourceName`)。調査を原典としない
  GIS 派生などは `displaySources: [{ label, url?, license? }]` を明示する (`.claude/rules/blog-data-schema.md` §1.5)
- 計算方法・定義・対象の限定など読者に要る説明は `## データについて` 節に書く

以下の `<data-source>` タグは既存記事の図の直下に残っているもの。**新規記事では使わない**。
図の直下の出典は、snapshot の `figureSources` (図の `source.json` から導出) があればそれを表示し、タグは描かない
(CHART-SOURCE-DERIVE-01・2026-12-14)。旧 snapshot と、出典を 1 件も導出できない記事だけタグを描く。

```html
<data-source url="https://www.e-stat.go.jp/..." label="e-Stat 社会生活統計指標"></data-source>
<data-source url="https://..." label="厚生労働省" year="2023年"></data-source>
<data-source label="e-Stat" note="社会生活統計指標および人口動態統計を使用"></data-source>
```

| 属性 | 必須 | 説明 |
|---|---|---|
| `url` | △ | 出典 URL（リンクにする場合） |
| `label` | ○ | 出典名（URL がない場合はテキスト表示） |
| `year` | × | 年度（「（2023年）」の形で表示） |
| `note` | × | 補足テキスト |

### サイト内リンク（カード型）

ランキングページ・相関ページへの誘導リンク。横幅いっぱいのカード形式で右矢印付き。

> **配置の正典は `.claude/rules/blog-quality-standards.md`「source-link の配置」**。
> 本ファイルは記法 (タグ形式) を示すのみ。`/ranking/` への `<source-link>` は**対応する図・データを扱うセクション内 (SVG 図の直下) にインライン配置**し、記事末尾に 2 個以上集約しないこと (検査: `node .claude/scripts/blog/audit-article-structure.mjs`)。

```html
<source-link href="/ranking/unmarried-ratio-male-30-34">47都道府県の未婚率ランキングをもっと見る</source-link>
<source-link href="/correlation?x=unmarried-ratio-male-30-34&y=total-fertility-rate">未婚率 × 出生率の相関を都道府県別に見る</source-link>
```

| 属性 | 必須 | 説明 |
|---|---|---|
| `href` | ○ | リンク先パス |
| children | ○ | リンクテキスト |

## 非対応記法

- 脚注（`[^1]`）
- 数式（`$...$`、`$$...$$`）
- Mermaid ダイアグラム
- Obsidian 独自リンク（`[[wikilink]]`）
