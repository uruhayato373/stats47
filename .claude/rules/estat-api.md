---
paths:
  - "packages/estat-api/**"
  - "data/metrics/**"
  - ".claude/{skills/estat,scripts/estat}/**"
  - "data/estat/**"
  - ".claude/agents/{estat-researcher,data-ingester,ranking-expander,theme-researcher,gis-curator}.md"
---

## 展開の採否 (2027-01-02 オーナー決定)

e-Stat に値がある題材は、都道府県も市区町村もすべて展開する。採るかどうかを、価値や見やすさで決めない。

- 外してよい理由は 3 つだけで、台帳の `kind` に書く。`different-definition` (定義が違い、ほかの年や指標とつなげられない)・`value-error` (原表の値が誤っている)・`no-value` (県の値も市区町村の値も無い)。
- 公開中の指標に同じ値があるときは `covered` と書く。まだ展開していないものは `pending` と書き、`excluded` にしない。
- 次は外す理由にならない。年が古い。年・県・市がそろわない。値のある県が少ない。検索が少ない。区分の掛け合わせである。内訳が細かい。題が伝わりにくい。標本や件数が少ない。順位が年で入れ替わる。総数と順位が似る。本社の所在地で数えている。行政の内部の数である。表の形が読みにくい。件数が多い。
- 読むときに注意が要る値 (標本が小さい・本社でまとめて数える・一部の県だけ、など) は、外さずに指標の `note` に書く。
- 市区町村の表を「県の値が無い」で外さない。市区町村の指標にする。
- 掛け合わせと内訳は、親の指標の `series` に `label` を付けて足す (`metric-config-standards.md`「見方」)。
- 新しい基準が要ると思ったら、自分で足さずにオーナーに聞く。

守らせるのは台帳の Schema (`excluded` は `kind` が必須) と `npm run estat:pending` (展開待ちの件数。`--strict` で 0 を確かめる)。
# e-Stat API データ取得規約

既存の e-Stat カタログ (R2 `estat-catalog/`) と表の写し (非公開 R2 `estat-tables/`・台帳 `data/estat/table-snapshots.json`・`estat-table-snapshot.ts --check-updates`) を、新しい取得を作る前に先に引く。 e-Stat の取得は Mac と CI の両方でできる (2026-11-14 オーナー決定。app ID は公開の値で `apps/web/.env.development`)。呼び出しは共通の入口 (`check-estat-entrypoint.mjs` が直書きを止める) を使う。

## 規約

- **`cdTimeFrom`/`cdTimeTo`（年度範囲指定）を使わない。** 全年度を一括取得し、必要な年度はメモリ上で `yearCode` フィルタする。理由:
  - R2 キャッシュキーが `statsDataId` + `cdCat01` 等で決まるため、年度範囲パラメータの違いでキャッシュが分断され、同じデータが複数キャッシュされる
  - 全年度取得→メモリフィルタの方がキャッシュヒット率が高く、API 呼び出し回数を最小化できる
- **`cdArea`（地域コード指定）を使わない。** 全都道府県を一括取得し、`areaCode` でフィルタする。理由は同上（47都道府県でキャッシュを共有）
  - 例外: 表の写し (`estat-table-snapshot.ts`) は、地域と年以外の軸で最も細かく分けても 1 ファイル 5 万行を超える表に限り、都道府県を割らない `cdAreaFrom`/`cdAreaTo` の範囲で要求を分ける (2026-11-15 オーナー決定。範囲は `planTablePartitions` の `areaRanges` が決め、キーは `area=<from>-<to>`)
- **地域コードは5桁（`01000`〜`47000`）に統一。** 2桁→5桁の正規化は不要な設計とする。変換・判定・全国コード・県の数が要るときは `@stats47/area` の正本 (`packages/area/src/utils/area-code.ts`: `to5DigitPrefCode`・`to2DigitPrefCode`・`isPrefectureAreaCode`・`NATIONAL_AREA_CODE`・`PREFECTURE_COUNT` など) を使い、`slice(0, 2)`・`` `${pref}000` ``・`"00000"`・`47` を書かない (`check-area-year-entrypoint.mjs` が数える)

## e-Stat に「無い」データ（再調査防止・2026-06 確認）

estat-researcher で再調査する前に、以下は **e-Stat API に存在しない / 取得不可**と確定済み。総務省の公開 Excel を別経路で取り込むこと（手本: `apps/web/scripts/generate-finance-cards*.py`、出典 `https://www.soumu.go.jp/iken/zaisei/card.html`）。

- **地方財政状況調査「決算カード」本体（団体別の絶対額・基金内訳・実質収支額・標準財政規模）**: 政府統計コード `00200251` 配下の団体別表は **FY2017-2018 で凍結**（多くは FY2009 止）。市区町村団体別 × 2020-2024 連続は **構造的に取得不可**。
- **類似団体区分・類似団体平均**: e-Stat に統計表として **存在しない**（決算カード/財政状況資料集/健全化判断比率/類似団体いずれも 0 件）。`市町村類型` は総務省決算カード Excel から抽出する。
- **SSDSの財政項目を県だけと決めつけない**: `0000010104` は都道府県、`0000020204` は市区町村。2026-11-13に普通会計の歳入・歳出と内訳12項目について、2018〜2022年度・47都道府県/1,741市区町村の全座標と欠測0を確認した（証拠: `data/products/landing-evidence/p-04.json` の `analysisRevision.sources`）。決算カード本体が取得できないことと、SSDSの項目が取得できないことは別。基金内訳など未照合の項目は各表のメタ情報・実値を確認し、P-04の確認範囲を全項目へ広げない。

## 年（time コード）の正規化

e-Stat の `@time` は **10 桁のフルタイムコード**（例 `"2009100000"` = 2009年度、先頭4桁が年）。
これを **4 桁年に正規化せずに保存すると不具合が再発する**（年フィルタが 0 件・年セレクタにフルコード表示・
ランキング年次の不整合など）。過去に複数回発生（page-data-batch の 0 行バグ、config の 60 件混入等）。

**規約:**

1. **`year` は常に 4 桁文字列/数値**（`"2009"` / `2009`）。フルコード（`2009100000`）を SSOT に持たない。
2. **`metrics/*.ts` の `years`（`{from,to}` / `{years:[…]}`）は 4 桁年のみ**。フルコード禁止。
3. **R2 の `yearCode` も 4 桁**（`values.json` / `cities.json`）。
4. **time コード → 年の変換は必ず正準ユーティリティ `extractYearCode` を使う**
   （`packages/estat-api/src/stats-data/utils/extract-year-code.ts`）。
   各所で ad-hoc な `code.slice(0,4)` を新規に書かない（既存は許容、新規は util へ）。
5. **新規 metric 量産・編集後は lint を実行**:
   ```bash
   npm run validate:years --workspace=@stats47/data-configs
   ```
   フルコード/不正年（1900–2100 外）が config に混入していれば fail する。CI / pre-commit / data-ingester
   agent の量産フローに組み込むこと。

**page-data-batch の扱い:** `inYearRange` はフルコードが来ても 4 桁に正規化して比較する防御を持つが、
**SSOT（config）側を 4 桁に保つのが正**。lint で担保する。

## 家計調査の品目の範囲は収支項目分類で確かめる (2026-10-08)

家計調査の品目に**何が含まれ何が含まれないか**は、e-Stat の分類名からは分からない。総務省 統計局の
「収支項目分類及びその内容例示」の控え `data/estat/kakei-classification/<改定>.json` を正本にし、
metric の title・subtitle・note やブログ本文で品目の範囲を書く前に読む。

- 実例: 「371 ぎょうざ」は冷凍品を含まない (公式の例示「× ぎょうざの冷凍品→370」)。冷凍は「370 冷凍調理食品」に入る。
  これを確かめずに、metric の注記とブログ本文に「冷凍餃子も数える」と書いていた。
- 検査: `npm run estat:kakei-classification:check` が全家計調査 metric の文言を「× 含まれない」例示と突き合わせる
  (PR CI の Kakei Item Classification Gate)。語の照合なので、意味の正しさの最終判断は正本の例示を読んで行う。
- 統計局が改定を出したら `npm run estat:kakei-classification:build -- --revision <年>` で控えを作り、
  `check-kakei-classification.ts` の `TABLES` に新しい表と改定を足す。

## 関連

- **e-Statメタデータ完全カタログ** (全国/都道府県/市区町村のstatsDataId+分類コード+年次+エリア種別を月次でR2保有): 初回のみ`catalog.mjs pull`、以後`node --import tsx .claude/scripts/estat/catalog.mjs search <語>`。統計表の存在確認は生API呼び出しの前にこちらを先に引く。設計 `docs/02_実装計画/48_e-Statカタログ実装仕様.md`
- e-Stat API クライアント: `packages/estat-api/` (呼び出しの入口は TS が `src/ingest.ts`、素の node が `packages/ops/src/estat/catalog-api.mjs`。URL と app ID の直書きは `check-estat-entrypoint.mjs` が止める)
- 正準ユーティリティ: `packages/estat-api/src/stats-data/utils/extract-year-code.ts`（`extractYearCode`）
- year lint: `packages/data-configs/scripts/validate-metric-years.ts`（`npm run validate:years`）
- **metric config 構造規約 (category 17 軸 / title・subtitle・note・description の役割)**: `.claude/rules/metric-config-standards.md`（lint: `npm run validate:config`）
- 関連スキル: `/fetch-estat-data`, `/inspect-estat-meta`, `/search-estat`, `/page-data-batch`
- 関連エージェント: `data-ingester`（量産後に validate:years と validate:config を実行する）
