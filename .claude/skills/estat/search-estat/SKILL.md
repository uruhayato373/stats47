---
name: search-estat
domain: data
description: e-Stat API で統計表を検索し statsDataId を特定する。Use when user says "e-Stat検索", "統計データ探して", "statsDataId". キーワード・分野コード・政府統計コードで検索.
primary_agent: estat-researcher
co_agents: [theme-designer]
---

e-Stat API の統計表を検索し、statsDataId を特定する。

## 事前確認

新規検索の前に `.claude/skills/estat/references/README.md` を確認し、既知のテーブルや e-Stat API 未登録の統計を把握すること。該当する調査のリファレンスファイルがあれば、そちらも読むこと。

## 用途

- キーワードで統計表を探したいとき（例: 「待機児童」「人口移動」）
- 統計分野コードで一覧を取得したいとき（例: 02=人口・世帯）
- 政府統計コードから統計表を絞り込みたいとき
- `/fetch-estat-data` で使う statsDataId を調べたいとき

## 引数

ユーザーから以下を確認すること（いずれか1つ以上）:

- **keyword**: 検索キーワード（任意）
- **statsField**: 統計分野コード 2桁（任意）
- **statsCode**: 政府統計コード 5桁 or 8桁（任意）
- **collectArea**: 集計地域区分 `1`=全国, `2`=都道府県, `3`=市区町村（任意）
- **limit**: 取得件数（任意、デフォルト: 20）

## 手順

### Phase 0: e-Statメタデータ完全カタログ → git-tracked references の順で確認（API より先に実行）

**最初に R2 estat-catalog を検索する** (`docs/02_実装計画/48_e-Statカタログ実装仕様.md`)。
全国/都道府県/市区町村の全statsDataId + getMetaInfo要約 (年次・エリア種別・47県判定) を持つ月次更新カタログ。

```bash
node --import tsx .claude/scripts/estat/catalog.mjs pull   # 初回のみ (.local/estat-catalog/ へ取得)
node --import tsx .claude/scripts/estat/catalog.mjs search <キーワード> [--pref-only] [--collect-area 2]  # collect-area 0 = 集計地域区分「該当なし」 (家計調査など)
```

見つけた表の採否は `data/estat/table-decisions/decisions.json` を先に引く (公開済み・保留・対象外の理由と再確認の条件)。
全件を区分し直すときは `npm run estat:tables -- --work <作業用ディレクトリ> --fetch` (入口は `.claude/scripts/estat/classify-tables.mjs`)。

見つかればそのstatsDataIdで`/inspect-estat-meta`へ進む (Phase 1をスキップ)。見つからない場合だけ
git-tracked references を確認する。**恒久カタログは git-tracked `.claude/skills/estat/references/*.md`**（`/inspect-estat-meta` で把握した頻用表を蓄積する索引）。

> 旧「ローカル D1 `estat_metainfo` の 8,000 行自動カタログ」は廃止（retired D1 由来で git 再生成不可・seed なし）。カタログの真実源は **e-Stat API（Reference / 再生成）** で、よく使う表だけ references/*.md に蓄積する運用に移行した。

```bash
# references 索引をキーワードで検索（statsDataId が見つかれば API 不要）
rg -n "キーワード" .claude/skills/estat/references/*.md
cat .claude/skills/estat/references/README.md   # 分野別索引（社会・人口統計体系のコード体系を含む）
```

**references で見つかった場合**: その statsDataId で `/inspect-estat-meta` へ進む（Phase 1 をスキップ）。
**見つからない場合**: Phase 1 の e-Stat API 検索へ進み、有用な表は `/inspect-estat-meta` の Phase 3 で references に追記する。

### Phase 1: e-Stat API 検索（カタログにない場合のみ）

1. 共通 API で appId を解決してから検索する。値は出力しない:

```bash
node --import tsx --input-type=module <<'JS'
import path from "node:path";
import { pathToFileURL } from "node:url";
const api = pathToFileURL(path.resolve(process.cwd(), "packages/ops/src/estat/catalog-api.mjs")).href;
const { getAppId } = await import(api);
getAppId(); // import 前に NEXT_PUBLIC_ESTAT_APP_ID を解決する。値は表示しない

const { EstatStatsListFetcher } = await import(pathToFileURL(path.resolve(process.cwd(),
  "packages/estat-api/src/stats-list/services/fetcher.ts")).href);
const { EstatStatsListFormatter } = await import(pathToFileURL(path.resolve(process.cwd(),
  "packages/estat-api/src/stats-list/services/formatter.ts")).href);

// --- 検索パラメータ（案件ごとにカスタマイズ） ---
const response = await EstatStatsListFetcher.searchByKeyword("<KEYWORD>", {
  limit: <LIMIT>,
  // statsField: "<FIELD_CODE>",   // 分野で絞り込む場合
  // statsCode: "<STATS_CODE>",    // 政府統計コードで絞り込む場合
  // collectArea: "2",             // 都道府県データのみ
});

const result = EstatStatsListFormatter.formatStatsListData(response);

console.log(`\n検索結果: ${result.totalCount} 件中 ${result.tables.length} 件表示\n`);
console.log("=".repeat(100));

for (const t of result.tables) {
  console.log(`[${t.id}] ${t.statName}`);
  console.log(`  題名: ${t.title}`);
  console.log(`  統計名: ${t.statisticsName}`);
  console.log(`  機関: ${t.govOrg} | 周期: ${t.cycle || "-"} | 調査: ${t.surveyDate || "-"} | 更新: ${t.updatedDate || "-"}`);
  if (t.mainCategory) console.log(`  分野: ${t.mainCategory.name}${t.subCategory ? " > " + t.subCategory.name : ""}`);
  console.log("-".repeat(100));
}

if (result.pagination.nextKey) {
  console.log(`\n次ページ: startPosition=${result.pagination.nextKey}`);
}
JS
```

### Phase 2: 結果分析

2. 出力を分析し、ユーザーに結果をサマリーで報告:
   - 該当件数
   - 主要な統計表（statsDataId、題名、機関、調査年）
   - 目的に合いそうな候補の推薦

3. ユーザーが特定の statsDataId を選んだら、`/fetch-estat-data` スキルへ誘導

## 検索メソッド一覧

| メソッド | 用途 | 主パラメータ |
|---|---|---|
| `searchByKeyword(keyword, opts)` | キーワード検索 | 検索ワード |
| `searchByField(fieldCode, opts)` | 分野別一覧 | 分野コード 2桁 |
| `searchByStatsCode(code, opts)` | 政府統計コード検索 | 5桁 or 8桁コード |
| `searchByCollectArea(area, opts)` | 地域区分検索 | "1"/"2"/"3" |
| `fetchStatsNameList(opts)` | 政府統計名一覧 | — |
| `fetchUpdatedStats(since, opts)` | 更新日以降の統計 | YYYY-MM-DD |
| `fetchAllWithPaging(params, pagingOpts)` | 全件取得（ページング） | maxResults, batchSize |

## 統計分野コード

| コード | 分野 |
|---|---|
| 01 | 国土・気象 |
| 02 | 人口・世帯 |
| 03 | 労働・賃金 |
| 04 | 農林水産業 |
| 05 | 鉱工業 |
| 06 | 商業・サービス業 |
| 07 | 企業・家計・経済 |
| 08 | 住宅・土地・建設 |
| 09 | エネルギー・水 |
| 10 | 運輸・観光 |
| 11 | 情報通信・科学技術 |
| 12 | 教育・文化・スポーツ・生活 |
| 13 | 行財政 |
| 14 | 司法・安全・環境 |
| 15 | 社会保障・衛生 |
| 16 | 国際 |

## 検索オプション (StatsListSearchOptions)

```typescript
{
  searchWord?: string;           // キーワード（スペース区切りで複数可）
  statsCode?: string;            // 政府統計コード
  statsField?: string;           // 分野コード（2桁）
  collectArea?: "1" | "2" | "3"; // 1: 全国, 2: 都道府県, 3: 市区町村
  surveyYears?: string;          // 調査年月（YYYYMM, 範囲: YYYYMM-YYYYMM）
  openYears?: string;            // 公開年月（同上）
  updatedDate?: string;          // 更新日（YYYY-MM-DD）
  limit?: number;                // 取得件数（デフォルト: 100, 最大: 10000）
  startPosition?: number;        // 開始位置（ページング用）
}
```


## クロスプラットフォーム

`packages/estat-api` の HTTP クライアントが `HTTP_PROXY` / `HTTPS_PROXY` を検出する。

## 注意

- **レートリミット**: e-Stat API は公称 60req/min。`fetchAllWithPaging` は内部で遅延制御する
- **TABLE_INF 構造**: API レスポンスの `TABLE_INF` は `DATALIST_INF` 直下に配置される（`LIST_INF` ネストなし）

## 関連スキル

- `/fetch-estat-data` — statsDataId 確定後にメタデータ調査 → ランキングデータ取得

## 年度カバレッジの事前確認 (metric 化する前に)

statsDataId を絞り込んだあと、**その座標で実際に何年分取れるか**を e-Stat API に問い合わせて
確認できる。年が数年しか無い metric を投入してから気づくと、config・R2・ranking の
再生成をやり直すことになる。

```bash
node .claude/scripts/estat/audit-time-coverage.cjs
```

候補 metric ごとに「期待年範囲 / 実在年範囲 / 年数 / 推定行数 / 充分か」の表を出す
(getMetaInfo で軽く当たり、必要な場合だけ getStatsData を叩く)。`NEXT_PUBLIC_ESTAT_APP_ID` が要る。

**gate ではなく調査ツール**。CI に入れない (実 API を叩くうえ、少ない年数が常に欠陥とは限らない —
調査自体が数年しか実施されていない統計もある)。判断は `estat-researcher` が行う。
