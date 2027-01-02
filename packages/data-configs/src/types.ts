import type { AuthoredPresentation, Denominator, DenominatorKind, MetricPresentation } from "@stats47/types";
import type { CategoryKey } from './category-keys.generated';

/** 地域のコードを都道府県コードへそろえる方式。主出典 (`EstatSource.areaRemap`) と補完の表 (`SupplementalSource.areaRemap`) が使う */
export const AREA_REMAPS = ['kakei-capital-city', 'capital-city-code', 'single-prefecture-region', 'prefecture-code-offset-2', 'rice-cost-2016-order'] as const;
export type AreaRemap = (typeof AREA_REMAPS)[number];
export const isAreaRemap = (value: unknown): value is AreaRemap => AREA_REMAPS.some((remap) => remap === value);

/**
 * MetricConfig 型定義 — page ごとの統計データ要件の真実源 (SSOT)
 *
 * 配置: data/metrics/<metric-key>.ts
 * registry: packages/data-configs/src/registry-source.ts (codegen)。読む入口は registry.ts
 * D1 metrics テーブル: 上記から build-time export される cache (編集禁止)
 */

export type EntityKind = 'prefecture' | 'city' | 'port' | 'migration-flow';

export const ENTITY_KINDS = [
  'prefecture',
  'city',
  'port',
  'migration-flow',
] as const;

/** データの取得元 */
export type SourceConfig =
  | EstatSource
  | KakeiChousaSource
  | MlitSource
  | ExternalSource
  | CalculatedSource;

/** e-Stat の表の分類の軸。就業構造基本調査・通信利用動向調査・学校教員統計調査は 7〜9 本の軸を持つ表がある */
export type EstatCategoryAxis = 'cat01' | 'cat02' | 'cat03' | 'cat04' | 'cat05' | 'cat06' | 'cat07' | 'cat08' | 'cat09';

export interface EstatSource {
  kind: 'estat';
  /** e-Stat statsDataId (10桁) */
  statsDataId: string;
  /** 大分類カテゴリ (例 "#C04505") */
  cdCat01?: string;
  /** サブカテゴリ */
  cdCat02?: string;
  /** 第3カテゴリ軸 (3軸テーブル用。例 患者調査 T37 の施設の種類=入院/外来) */
  cdCat03?: string;
  /**
   * 第4カテゴリ軸 (4軸以上のテーブル用。例 就業構造基本調査のフリーランス本業/副業別 × 本業所得)。
   * ★軸を 1 つでも絞り忘れると、同じ県が複数行になり rank が通し番号化して配信データが壊れる
   * (2026-07-30 に 15 metric で実害。正典: .claude/todo/backlog.md RANKING-VALUES-PARTITION-INTEGRITY-01)。
   */
  cdCat04?: string;
  /**
   * 第5カテゴリ軸。社会生活基本調査は cat01-cat05 の 5 軸を持つ表がある
   * (例 スマートフォン使用者の行動: 男女 × 曜日 × 教育 × 使用時間 × 行動の種類)。
   */
  cdCat05?: string;
  /** 第6カテゴリ軸。就業構造基本調査 (0004008467) が 6 本持つ */
  cdCat06?: string;
  /** 第7〜9カテゴリ軸。社会生活基本調査・住宅・土地統計調査・学校教員統計調査は第7、通信利用動向調査は第9まで持つ表がある */
  cdCat07?: string;
  cdCat08?: string;
  cdCat09?: string;
  /**
   * 地域の軸の絞り込み。都道府県が分類の軸にあり、地域の軸が別の意味 (出身高校の県別の表での進学先など) を持つ表だけに使う。
   * `areaAxis` と必ず組にする。単独では 1 県の値しか残らない。
   */
  cdArea?: string;
  /**
   * 表章項目 (tab) の絞り込み。
   * cat 軸ではなく tab に複数系列を持つ表がある (例 経済センサスの 701=事業所数 / 703=販売額、
   * 賃金構造基本統計の 08=給与額 / 12=賞与)。指定しないと系列が混在する。
   *
   * ★tab コードに年が含まれる表がある (経済センサスは "703-2021")。素の "703" では 0 件になるので、
   * 必ず getMetaInfo で実コードを確認してから書く。年が変わるとコードも変わる点に注意。
   */
  cdTab?: string;
  /**
   * 同一表の複数 tab を線形結合して 1 系列にする (`cdTab` とは排他)。
   *
   * 賃金構造基本統計調査には「年収」という表章項目が無く、
   * 平均年収 = きまって支給する現金給与額 (tab=08) × 12 + 年間賞与その他特別給与額 (tab=12)
   * で求める。tab を 1 つ pin するだけでは月額や賞与の生値になってしまう
   * (2026-07-30 実測: 大工の配信値 1,686.5 千円 = 月額系の生値。正しくは約 3,400 千円)。
   *
   * 各 tab を個別に取得し (area, time) をキーに合算する。
   * どれか 1 つでも欠測なら合算せず欠測として扱う (部分和を配信しない)。
   *
   */
  tabCombination?: ReadonlyArray<{ cdTab: string; factor: number }>;
  /**
   * 標本から推計した人数の表章項目。値と同じ (地域, 年) の人数を行に `sampleCount` として付け、
   * `minimum` 人未満の県・年は順位から外して「参考値」にする (`sample-count.ts`)。
   *
   * 賃金構造基本統計調査の職種別の表 (0003445758) は、県ごとの推計労働者数が数十人の職種があり、
   * 1 位・最下位が毎年入れ替わる (DATA-WAGE-TEACHER-COVERAGE-01。2026-11-14 オーナー決定)。
   * `cdTab` は `tabCombination` と同じく年代違いのコードをカンマで並べられる。`factor` は表の単位を人へ
   * 直す倍率 (「十人」なら 10)。
   */
  sampleCount?: SampleCountSpec;
  /**
   * 指定した cat 軸のメンバーを**合算**して全体値にする。
   *
   * 総数コードが無い軸、または一部の県にしか総数が出ない軸のためのもの。
   * 港湾調査で実測 (2026-07-30):
   *   - 入港船舶表の「航路」は 外国航路 / 内国航路 の 2 つだけで総数が無い
   *   - 海上出入貨物表の「輸送形態」は計を持つが、**輸送形態が 1 つだけの県には計の行が出ない**
   *     (岩手は一般のみで計が無い / 東京は 計 = 一般 + 自動車航送船 を実測で確認)
   *     計を pin すると 39 県 → 33 県に減る。メンバーを足せば全県そろう
   *
   * 欠測メンバーは 0 として扱う (その県にその区分が無いだけ)。
   * ただし**全メンバーが欠測なら合算せず欠測**にする (0 を捏造しない)。
   *
   * `area` は、県が分類軸にあり地域の軸に別の区分 (青果物卸売市場調査の市場の所在都市) が入った表だけに使う。
   */
  axisSum?: {
    axis: EstatCategoryAxis | 'area';
    codes: readonly string[];
  };
  /**
   * 同一 cat 軸のメンバーから**率**を作る (分子の和 / 分母の和 × 100)。
   *
   * 「率」の表章項目を持たず実数だけを載せる表が多い。分子と分母が同じ軸の別メンバーに
   * 入っているので、取り込み時に (area, time) で join して割る。
   *
   * **どちらも配列**なのは「部分 / 部分の合計」が実在するため:
   *   - 総数コードがある表: `{ numeratorCodes: ["22"], denominatorCodes: ["0"] }`
   *     (住宅・土地統計調査 0004021440 の cat01 = 0:総数 / 22:空き家 → 空き家率)
   *   - 総数コードが無い表: `{ numeratorCodes: ["322"], denominatorCodes: ["321","322"] }`
   *     (就業構造基本調査の cat04 = 321:正規 / 322:非正規 → 非正規率)
   * 1 コードだけの場合も配列で書く (2 通りの書き方を作らない)。
   *
   * 分子と分母が別の表章項目の表 (接種者数と対象者数など) は `axis: 'tab'` で作る。
   *
   * 分母が null または 0 以下の (area, time) は欠測 `"-"` にする (0 除算も 0% も捏造しない)。
   * 分子側の欠測メンバーは 0 扱い (`axisSum` と同じ)。ただし分子が全欠測なら欠測。
   * 値域は shape-gate の percent 検査が自動で見る (分子分母を取り違えると 100 を超えて落ちる)。
   */
  axisRatio?: {
    axis: EstatCategoryAxis | 'tab' | 'area';
    numeratorCodes: readonly string[];
    denominatorCodes: readonly string[];
  };
  /**
   * 都道府県が area 軸ではなく **cat 軸**に入っている表の写像。
   *
   * 患者調査 (0004026104 系) は area 軸を持たず、都道府県が cat03 のコード 1〜48
   * (1=全国 2=北海道 … 48=沖縄) に入る。`@area` を読む通常経路では構造的に 0 行になる
   * (2026-07-30 に「cdCat01 の誤座標」と誤診していた 6 metric の真因)。
   *
   * - `seq-pref`: コード n → `String(n-1).padStart(2,"0")+"000"`。
   *   取り込み時に getMetaInfo の CLASS 名を県名マスタと突合し、不一致なら fail する
   *   (写像の決定性だけに頼らず、実データで検証する)。
   * - `name`: CLASS 名を県名で解決する (任意コードの表用。例 農林業センサス系の
   *   `1002=全国農業地域_北海道`)。全国・地域ブロックは落とす。
   * - `compound-name`: CLASS 名が年・地域・分類を区切り文字で連結した形の表用
   *   (`CompoundNameAreaAxis`)。県と市区町村の両方を名前の地域コードで解決する。
   * - `seq-municipality`: 市町村名だけを地域コード順に並べた表用 (作物統計の市町村別データ)。並び順と名前で
   *   マスタと 1 対 1 に照合し、1 件でもずれれば fail する。県の行を持たないので `entities` は city だけ。
   * - `code-name`: 名前の頭に県 (2 桁)・市区町村 (5 桁) のコードが付いた表用 (工業統計の市区町村編の「【01100】札幌市」、
   *   医療施設調査の「01202 函館市」)。県は県名、市区町村は現行のマスタの名前と照らし、合わない行と二次医療圏などは地域にしない。
   * - `bureau`: 法務局・地方法務局 (登記・戸籍・人権) と地方検察庁 (検察統計) の管区の表用。管区は県と 1 対 1 で、
   *   北海道だけが札幌・函館・旭川・釧路の 4 つに分かれるので足して 1 県にする。**件数だけに使う** (率や平均は足せない)。
   */
  areaAxis?:
    | {
        /** 県のコードが標準の 5 桁でない表 (例 「東北_青森」=51020) は area 軸を `name` で読む */
        axis: EstatCategoryAxis | 'area';
        scheme: 'seq-pref' | 'name';
        /**
         * 表が対象とする県の範囲。`coastal` は海面漁業統計のように海のない 8 県の行を持たない表で、
         * その 8 県ちょうどが欠けることを許す。`except-okinawa` は沖縄県だけが無い表 (内水面の漁協・本土復帰前)。
         * `{ missing: ["東京都", "沖縄県"] }` は名指しした県だけが無い表 (米の生産費など、対象のいない県の行が無い表)。
         * それ以外の欠けは従来どおり fail。未指定は 47 県。
         */
        coverage?: 'coastal' | 'except-okinawa' | { missing: readonly string[] };
        /**
         * 調査年に足す年数。農林業センサスの表は「令和２年_…」「平成27年_…」のように
         * 前回の値を別の項目として並べるので、前回の項目を選ぶときに `-5` を書いて前回の年にする。
         * 時間軸の無い表か、時間軸が 1 時点だけの表に書ける。2 時点以上ある表に書くと取り込みを失敗させる。
         */
        yearOffset?: number;
        /**
         * 産業と県を 1 つの軸に縦に並べた表 (企業活動基本調査の `総合計　01　北海道`・`製造業　01　北海道`) で使う産業の見出し。
         * この見出しで始まる行だけを県の行として読む。`scheme: 'name'` のときだけ書ける。
         */
        rowGroup?: string;
      }
    | { axis: EstatCategoryAxis; scheme: 'seq-municipality' }
    | { axis: EstatCategoryAxis; scheme: 'code-name' }
    | { axis: EstatCategoryAxis | 'area'; scheme: 'bureau' }
    | CompoundNameAreaAxis;
  /**
   * 1 県 1 枚に分かれた表の束 (台帳 `estat.area-table-sets` の名前)。`statsDataId` には束の中の 1 枚 (出典リンクに使う) を書く。
   * 地域と年は台帳が決めるので、`areaAxis` とは同時に使わない。
   */
  areaTables?: string;
  /**
   * 市区町村コード 5 桁の表から、県庁所在市 (東京は特別区部) の値を都道府県の値として採る (小売物価統計の都市別の表)。
   * 県全体の値ではないので、`note` に県庁所在市の値であることを書く。家計調査は `kakei-chousa` を使う。
   *
   * `single-prefecture-region`: 北海道と沖縄県の行が無く「北海道地方」「沖縄地方」の行だけがある表 (農地の権利移動・借賃等調査) で、
   * 県 1 つだけの地方の行を県の値として採る。経済産業局の管区・集落営農実態調査の全国農業地域・土地基本調査の北海道ブロックも同じ。年や品目によって県の行もある表では、県の行の数値を優先する。
   *
   * `prefecture-code-offset-2`: 県コードが一律に 2 つずれた表 (工業統計調査 2017〜2020 年の産業編。03000 = 北海道、49000 = 沖縄) を正しいコードへ戻す。
   *
   * `rice-cost-2016-order`: 米生産費の 2016 年の表だけ、茨城〜福井の 10 県の値が原典の並び (新潟・富山・石川・福井・茨城…) のまま県コードの順に置かれているのを、正しい県へ戻す。
   */
  areaRemap?: Exclude<AreaRemap, 'kakei-capital-city'>;
  /**
   * 時間軸の粒度を年計に限定する。
   * 月次・四半期を同じ表に持つ統計がある (例 商業動態統計は 1 年あたり 年計1 + 四半期4 + 月次12 = 17 行)。
   * `extractYearCode` が 4 桁年へ正規化すると同じ年に潰れて重複するため、年計 (`YYYY000000`) だけを採る。
   * cdTime で絞らないのは R2 キャッシュの分断を避けるため (`.claude/rules/estat-api.md`)。
   */
  timeScope?: 'annual';
  /**
   * **金額単位族の換算専用**。e-Stat の原単位 (`@unit`) から `config.unit` へ直すための倍率。
   * `10^k` 以外を書かない。
   *
   * e-Stat は倍率を単位文字列に埋め込む (`千円` / `百万円`)。取り込みは値を変換せず
   * `unit` は config の文字列を貼るだけなので、宣言が無いと config が「万円」でも値は
   * 千円のまま配信される。2026-08-05 に職業別平均年収 39 件がこの状態で 10 倍過大だった
   * (東京の調理従事者が 4,153.9「万円」)。
   *
   * 期待値は `10^(原単位の指数 - config.unit の指数)`。千円 → 万円 なら `0.1`、
   * 百万円 → 円 なら `1000000`。整合しているかは
   * `packages/data-configs/scripts/audit-money-unit-scale.ts` が全数監査する。
   *
   * ★`tabCombination` の `factor` とは別物。あちらは系列の線形結合の係数で**単位を変えない**
   * (千円を 12 倍しても千円)。混同すると二重に掛かる。
   *
   * 正典: `.claude/rules/unit-semantics-standards.md` / `packages/data-configs/src/money-unit.ts`
   */
  valueScale?: number;
  /**
   * 原表が「値が無い」を 0 で載せている表で、0 を欠測として読む (補完の表の行にも効く)。
   * 0 円の平均給与や、全日制高校の運営費が 0 円の県のように、0 が実際の値になり得ない指標だけに書く。
   */
  zeroAsMissing?: true;
  /** 表示用 source 名 (UI ラベル) */
  displayName?: string;
  /** 出典 URL (UI リンク) */
  url?: string;
}

/** `CompoundNameAreaAxis.fields` の 1 要素 (名称を区切った各部分の役割) */
export type CompoundNameField = 'time' | 'year' | 'area' | 'areaName' | 'class' | 'className';

/**
 * 年・地域・分類が **1 つの分類軸の名称**に連結されている表の写像 (`areaAxis.scheme: 'compound-name'`)。
 *
 * 経済構造実態調査 (製造業事業所調査) の地域編 0004069480 は time・area 軸を持たず、cat02 の名称が
 * `2023000000_2023_23211_豊田市_00_製造業計` (時間_年_地域コード_地域名_産業コード_産業名) の形で、
 * コード自体は意味のない通し番号。名称を分解して地域コード (2 桁=県 / 5 桁=市区町村) と時間を取り出し、
 * 分類コードが `classCode` の行だけを残す。区切りの数が `fields` と違う名称、マスタに無い地域コードは
 * 黙って捨てずに取り込みを失敗させる (純関数は `area-axis.ts` の `parseCompoundName`)。
 */
export interface CompoundNameAreaAxis {
  axis: EstatCategoryAxis;
  scheme: 'compound-name';
  /** 名称の区切り文字 (例 `_`) */
  separator: string;
  /** 区切った各部分の役割を先頭から順に。`area`・`class` は必須。`time` の無い名称 (年が別の軸にある) は表の調査年を使う */
  fields: readonly CompoundNameField[];
  /** 残す分類コード (例 産業 `00`=製造業計)。他の分類の行は落とす */
  classCode: string;
  /**
   * 名称の時間に足す年数。名称の時間は金額の実績年 (2024) だが、事業所数と従業者数は翌年 6 月 1 日の値なので、
   * それらの指標だけ `1` を書いて調べた年に直す。
   */
  yearOffset?: number;
}

/** 推計の人数の取り方と、順位から外す下限 (`EstatSource.sampleCount`) */
export interface SampleCountSpec {
  cdTab: string;
  /** 表の単位を人へ直す倍率 (「十人」なら 10) */
  factor: number;
  /** この人数未満の県・年は順位から外して参考値にする */
  minimum: number;
}

export interface KakeiChousaSource {
  kind: 'kakei-chousa';
  /** 家計調査の cat01 等のフィルタ (実データは入れ子の {name,url} も含む) */
  filter?: Record<string, unknown>;
  displayName?: string;
  url?: string;
}

export interface MlitSource {
  kind: 'mlit';
  /** 国交省 resource ID */
  resourceId: string;
  displayName?: string;
  url?: string;
}

export interface ExternalSource {
  kind: 'external';
  /**
   * 一般化された外部 source (custom fetcher 必要)。既知の値は KNOWN_FETCHER_KEYS。
   * "manual" (手動抽出・PDF/xlsx/HTML 由来) は config.provenance (SourceProvenance) 必須。
   * 正典: `.claude/rules/data-provenance-standards.md`
   */
  fetcherKey: string;
  /**
   * fetcher 依存の設定。手動抽出 (fetcherKey:"manual") は provenance を格納する:
   * `{ source:{name,url,license?}, description?, provenance: SourceProvenance }`。
   * 機械再取得系 (mlit_ksj/estat) は再取得キー (ksjDataId+ksjVersion / statsDataId) を格納する。
   */
  config: Record<string, unknown>;
  displayName?: string;
  url?: string;
}

/**
 * 既知の fetcherKey。"unknown" は出典欠落を意味し新規投入禁止 (既存は是正対象)。
 * lint (validate-metric-config.ts) が provenance 必須クラスの判定に使う。
 */
export const KNOWN_FETCHER_KEYS = [
  'manual',
  'mlit_ksj',
  'mlit_dpf',
  'estat',
  'ssds',
  'local-public-employee-salary',
  'calculated',
  'unknown',
] as const;
export type KnownFetcherKey = (typeof KNOWN_FETCHER_KEYS)[number];

/**
 * 手動抽出データ (PDF/xlsx/HTML 由来) の再現性メタ (provenance)。
 * statsDataId 等で機械再取得できない source は、これが無いと復元不能になる。
 * 手本: `data/metrics/ambulance-hospital-arrival-time.ts`。
 * lint は fetcherKey:"manual" に対し {url|pdfUrl, accessedAt, extraction, verification, restore} を必須化する。
 */
export interface SourceProvenance {
  /** 版一覧/ランディングページ URL (年版で変わりうる) */
  publicationIndexUrl?: string;
  /** 実データファイルの直リンク (PDF/xlsx/CSV)。復元の起点 */
  pdfUrl?: string;
  /** 汎用: 実ファイル URL (pdf 以外) */
  url?: string;
  /** 表名・シート名 (例 "別表8の1 病院収容所要時間別搬送人員の状況") */
  table?: string;
  /** PDF 内ページ番号 */
  pdfPage?: number;
  /** どの列/セルが値か (例 "令和6年中 平均(分)") */
  valueColumn?: string;
  /** データの対象年 (例 "令和6年(2024)中") */
  dataYear?: string;
  /** アクセス日 (ISO date) */
  accessedAt?: string;
  /** 抽出手法 (再現手順) */
  extraction?: string;
  /** 検算 (公表全国値との一致等) */
  verification?: string;
  /** 復元コマンド (誰でも一次資料から再取得・突合できる) */
  restore?: string;
}

export interface CalculatedSource {
  kind: 'calculated';
  /** 計算式 (numerator / denominator 等の組合せ) */
  formula: CalculationFormula;
}

export type CalculationFormula =
  | { op: 'divide'; numerator: string; denominator: string }
  | { op: 'multiply'; left: string; right: string }
  | { op: 'subtract'; left: string; right: string }
  | { op: 'per_population'; numerator: string };

/** 取得対象年 */
/**
 * `MetricConfig.supplementalSources` の 1 件。軸の pin だけを持つ単発クエリに限る。
 * 年によって都道府県が分類軸に入っている表 (海面漁業生産統計の年次表など) は `areaAxis` で写像する。
 * 実数だけを載せる表から率を作るときは `axisRatio` (同じ軸の分子と分母の比。小数 1 桁に丸める)。
 * 年齢階級・各歳のように総数コードが無い区分の合計は `axisSum` (同じ軸のコードを足す。全コード欠測の地域は欠測のまま)。
 */
export type EstatSupplementSource = Pick<
  EstatSource,
  'kind' | 'statsDataId' | 'cdCat01' | 'cdCat02' | 'cdCat03' | 'cdCat04' | 'cdCat05' | 'cdCat06' | 'cdCat07' | 'cdCat08' | 'cdCat09' | 'cdArea' | 'cdTab' | 'areaAxis' | 'areaTables' | 'axisSum' | 'axisRatio' | 'tabCombination' | 'timeScope' | 'displayName' | 'url'
>;

/**
 * e-Stat の外の原典から別の取り込みが作り、公開中の観測値 (`statsR2Key` の県・市区町村のファイル) に入れた年を、
 * e-Stat の取り込みが作り直すときに残す補完。e-Stat の取り込みは原典を読まず、公開中の値をそのまま引き継ぐ。
 * 値を作るのは `ingest` の取り込み (external-metric-ingest.yml の選択肢) で、原典との照合もそこで行う。
 * 公開中にその年が無ければ何も足さない (取り込みが先に走っていない状態)。
 */
export interface RetainedPublishedSupplementSource {
  kind: 'retained-published';
  /** 値を作る取り込み (external-metric-ingest.yml の選択肢の名前) */
  ingest: string;
  displayName: string;
  url: string;
}

export interface SupplementalSource {
  /** 補完側の値を採る年 (4 桁) */
  years: readonly number[];
  source: EstatSupplementSource | RetainedPublishedSupplementSource;
  /** 主出典で足りない理由 (監査で読む説明) */
  reason: string;
  /**
   * 補完側の原単位 → `config.unit` の換算倍率 (`10^k`)。主出典の `valueScale` と同じ意味。
   * 未宣言なら主出典と同じ倍率を引き継ぐ (補完の表が主出典と同じ原単位のとき)。
   * 補完の表だけ原単位が違うとき (主は千円・補完は円など) に宣言する。
   */
  valueScale?: number;
  /**
   * 補完の表の値の書き方。`"hours-minutes"` は「7.45」が 7 時間 45 分を表す表
   * (社会生活基本調査の 1986〜2001 年)。取り込みで分 (7×60+45=465) へ直す。`valueScale` とは同時に使えない。
   */
  valueNotation?: 'hours-minutes';
  /**
   * この補完を当てる対象。未宣言なら都道府県と市区町村の両方。
   * 市区町村も持つ指標で、補完の表が都道府県の値しか持たないときは `['prefecture']` にする
   * (宣言しないと市区町村の一部の年だけ補完の表の行が混ざらずに年が欠ける)。
   */
  entities?: readonly ('prefecture' | 'city')[];
  /**
   * 県庁所在市の値を都道府県へ写す方式。社会・人口統計体系の家計・物価の指標 (Ｌ 家計) は県庁所在市の値を
   * 都道府県コードに載せているので、補完の表 (市単位) も同じに揃える。都道府県にならない市 (川崎・堺など) は捨てる。
   * - `kakei-capital-city`: 家計調査の地域コード (原則 NN003、福岡市は 40004)
   * - `capital-city-code`: 市区町村コード 5 桁 (消費者物価指数など。13100 = 東京都区部)
   * - `single-prefecture-region`・`prefecture-code-offset-2`: `SourceConfig` の `areaRemap` と同じ
   * 補完は都道府県にだけ当てる (`entities: ['prefecture']` と併せて宣言する)。
   */
  areaRemap?: AreaRemap;
}

/**
 * `MetricConfig.cityValueCorrections` の 1 件。元の統計表の誤りを公表値へ置き換える。
 * `sourceValue` と食い違う値を取り込んだら止まるので、元の表の訂正に気づける。
 */
export interface ValueCorrection {
  areaCode: string;
  /** 補正する年 (4 桁) */
  year: number;
  /** 元の統計表の値 */
  sourceValue: number;
  /** 置き換える公表値 */
  value: number;
  /** 誤りと判断した根拠 (監査で読む説明) */
  reason: string;
  /** 公表値の出典 */
  sourceUrl: string;
}

export type YearSpec =
  'all' | { from: number; to: number } | { years: number[] };

/**
 * 年を外す理由の種類 (2026-10-30 オーナー決定「利用できるデータは全て利用する」)。外してよいのは次の 4 つだけで、
 * 「まだ判断していない」「念のため」は外す理由にならない (PR の年の検査 `sync-estat-years --check` が止める)。
 * - series-break: 調査の対象・方法が変わり、同じ系列として比べられない
 * - definition-change: 指標の定義・基準 (基準年・分類) が変わった
 * - value-error: 公表値の誤り・訂正前の値など、使うと誤った値になる
 * - cadence-alignment: 系列の間隔をそろえるため (例: 5 年おきの系列の中間年)
 */
export type YearExclusionKind = 'series-break' | 'definition-change' | 'value-error' | 'cadence-alignment';

/** `MetricConfig.yearExclusions` の 1 件。 */
export interface YearExclusion {
  /** 外す年 (4 桁) */
  years: readonly number[];
  /** 外す理由の種類 */
  kind: YearExclusionKind;
  /** 外す理由 (読み手が年を戻すかどうかを判断できる文。根拠の資料があれば URL も書く) */
  reason: string;
}

/** 可視化 */
export type VisualizationConfig = AuthoredPresentation;

/** 表示 */
export type DisplayConfig = import('@stats47/types').ValueDisplayConfig;

/** 計算オプション (per_population, per_area などの派生 metric 生成定義) */
export type NormalizationOption = import('@stats47/types').AuthoredNormalizationOption;

/**
 * 分子・分母・結果それぞれの期間基準。
 *
 * ★金額の単位 (円/千円) が同じでも **期間が違えば足し引きできない**。実例:
 * `disposable-income-after-rent` は月額の可処分所得から**年額**の民営家賃を引いており、
 * 控除額が 12 倍過大だった (2026-08-05 発見・1 位が山形→東京に入れ替わる規模)。
 * e-Stat のメタは期間を明示しない (`@unit` はどちらも「円」) ため機械では判別できず、
 * **config に人が宣言する以外に検出手段が無い**。
 *
 * 換算は `result` を基準に決まる (月額結果に年額の項が来たら ÷12)。
 * 金額スケール (千円→万円 = 10^k) は別軸で、そちらは `MONEY-UNIT-SCALE-01` が扱う。
 */
export interface PeriodAlignment {
  numerator: 'monthly' | 'annual';
  denominator: 'monthly' | 'annual';
  result: 'monthly' | 'annual';
}

export interface CalculationOptions {
  isCalculated: boolean;
  isPairRelationship?: boolean;
  normalizationOptions?: NormalizationOption[];
  description?: string;
  /**
   * 分子・分母の期間基準。`type:"subtraction"` は宣言必須
   * (lint `[calc-period]`)。比は期間が約分されるので任意。
   */
  periodAlign?: PeriodAlignment;
  /**
   * 計算結果に掛ける定数。率を % にする `100` が主用途。
   * 期間換算 (`periodAlign`) とは独立に適用する。
   */
  scaleFactor?: number;
  type?: "ratio" | "per_capita" | "subtraction";
  numeratorKey?: string;
  denominatorKey?: string;
}

/**
 * e-Stat 機械分類の category キー (17 軸固定)。正本は data/categories/categories.json (カタログの categories.master) で、
 * 型はそこから生成する (category-keys.generated.ts。`npm run build:category-keys`)。
 *
 * ★ `MetricConfig.category` をこの union で縛ることで、`port` / `uncategorized`
 *   / `labor` / `local-economy` のような無効キーを **コンパイルエラー**にして
 *   再発を防ぐ (lint: validate-metric-config.ts でも runtime 検証)。
 */
export { CATEGORY_KEYS, type CategoryKey } from './category-keys.generated';

/** Metric 1 つ分の全データ要件 */
/** 値を割っている分母の種類。none は実数 (キー名が分母を名乗っていても実数の指標に書く) */
export type MetricDenominator = DenominatorKind | 'none';

export interface MetricConfig {
  /** kebab-case の一意キー。ファイル名と一致 */
  key: string;
  /**
   * 正準なランキング名 (h1 に表示)。
   * ★ 年 (例: 2018年)・データ注釈 (※/調査対象外) を **含めない**。
   *   年は `years`/`latestYear` が、注釈は `note` が持つ。
   */
  title: string;
  /**
   * 同名指標を区別するための短い定義補足のみ (例: 「乳用牛(めす)の飼養頭数合計」)。
   * ★ title の繰り返しにしない。データ注釈 (※) は `note` に置く。
   */
  subtitle?: string;
  /**
   * データの注意書き / methodology (例: 「内陸県は漁港がなく調査対象外 (0で表示)」)。
   * UI ではタイトルではなくチャート直下のキャプションに表示する。
   */
  note?: string;
  /**
   * 元の統計で値が無い自治体が「欠測」ではなく「該当なし」を意味するときの理由。「〜ため」の前に入る句で書く。
   * 例: 将来負担比率の「―」は将来負担が無いことを表す。市区町村ランキングは、この句で居ない自治体の数と理由を書く。
   */
  absentValueReason?: string;
  /**
   * 系列の終わり (2026-11-02)。統計の改定・調査の廃止で、この指標の値がこれ以上更新されない。
   * 調査ハブの一覧はこの指標を出さず、ランキングページの注記に終わった年と理由を出す。
   * 後継の指標があれば successorKey に書く (isActive の実在する指標)。
   */
  seriesEnd?: { lastYear: number; reason: string; successorKey?: string };
  /** 指標の定義・説明 (散文)。「統計の定義」カードに表示。 */
  description?: string;
  /** 単位 (例: "人", "万円")。"‐" は禁止。空文字は `unitless: true` の指標だけ。 */
  unit: string;
  /**
   * 原典に単位が無く (e-Stat の単位が「‐」)、画面にも単位を出さない指標。`unit` は空文字にする。
   * 全国の系列の生成器は、原典の「‐」「-」をこの指標の単位 (無し) と同じとみなす。
   */
  unitless?: true;
  /**
   * 分母 (種類・規模・対象。2026-11-26 から共通の型 Denominator)。実数の指標は 'none'。
   * 補足 (subtitle) の分母の文言は denominatorLabel(denominator) と一致させる (validate:config が検査する)。
   * 種類だけの文字列 ('population' など) は移行前の書き方で、規模が分からない指標に残っている。
   * 読むときは metricDenominatorOf (metric-denominator.ts) を通す。
   * unit に分母を足さないのは、表示が「人口10万人当たり … 人（人口10万対）」と二重になるため。
   */
  denominator?: Denominator | MetricDenominator;
  /** e-Stat 機械分類の category キー (17 軸のいずれか)。CategoryKey で型強制。 */
  category: CategoryKey;
  /** 観測値の取得元 */
  source: SourceConfig;
  /** 県と取得元が異なる場合の市区町村専用e-Stat表。statsDataIdは市表そのものを指定する。 */
  citySource?: EstatSource;
  /**
   * 主出典にまだ無い年を、別の e-Stat 表から補う。
   *
   * 社会・人口統計体系 (SSDS) は国勢調査の年に国勢調査の値を載せるが、公表から反映まで
   * 1 年近くかかる。その間に同じ定義の値を国勢調査の表から直接取るためのもの
   * (2026-09-30 実測: SSDS 2020 の 65歳以上割合は国勢調査の原数値と一致)。
   *
   * `years` の年は**補完側の値を採り**、主出典の同じ年は捨てる。主出典にも同じ年が
   * 現れたら取り込みが警告を出すので、値を確かめて補完を外す。
   * 補う年は `years` (取得年範囲) にも含めること (含めないと取り込みが止まる)。
   */
  supplementalSources?: readonly SupplementalSource[];
  /** 市区町村の値のうち、元の統計表の誤りを公表値へ置き換えるもの。順位の計算より前に当てる */
  cityValueCorrections?: readonly ValueCorrection[];
  /** 市区町村の値だけ取り込まない年。県の値は `years` のとおり残す (市区町村の表だけ公表値が誤っている年など) */
  cityYearExclusions?: readonly YearExclusion[];
  /** 保持するエンティティ種別 (どの stats_* に相当するか) */
  entities: EntityKind[];
  /**
   * 取得年範囲。e-Stat (estat / kakei-chousa) で県の値を取る metric は、全県の値がある年を
   * e-Stat の実在年の台帳 (`data/estat/availability/`) から `sync-estat-years.ts` が足し、
   * 値の無い年を外す。外したい年は手で消さず `yearExclusions` に理由付きで書く。
   */
  years: YearSpec;
  /**
   * 台帳に全県の値があるのに `years` に入れない年と、その理由。
   * 例: 基準年の切り替え前の旧系列、5 年おきに揃えた系列の中間年。利用できる年は全て使うのが原則で、
   * 外すのは `YearExclusionKind` の理由があるときだけ (2026-10-30 に移行時の未判断の除外 421 件を外して年を戻した)。
   */
  yearExclusions?: readonly YearExclusion[];
  yearFormat?: 'fiscal' | 'calendar' | 'plain';
  visualization: VisualizationConfig;
  display?: DisplayConfig;
  calculation?: CalculationOptions;
  /** sub-property tags (旧 additional_categories)。値は `category` と同じ 17 軸のキーに限る */
  additionalCategories?: CategoryKey[];
  /** group_key — テーマダッシュボードでの集約用 */
  groupKey?: string;
  /**
   * 調査 ID (surveys master への参照)。RankingItem.surveyId の SSOT。
   * statsDataId から決定的に導出できない editorial データのため config が保持する。
   */
  surveyId?: string;
  /**
   * 統計調査 taxonomy の明示的な対象外契約。
   * 行政台帳・施設レジストリ・GIS 集計など、調査へ誤接続してはいけない指標だけに付ける。
   */
  surveyScope?: 'not-applicable';
  /** surveyScope を付けた根拠。監査可能な説明として10文字以上を必須にする。 */
  surveyScopeReason?: string;
  /**
   * 関連タグの tagKey 配列 (例: ["population", "aging"])。RankingItem.tags の SSOT。
   * 手動付与の editorial データ。builder で { tagKey } 形に写像する。
   */
  tags?: string[];
  /**
   * SEO。題と説明文は書かなければ、項目の組み立てが最新年の観測値から作る (年・1 位・最下位・倍率)。
   * 書けるのは年と値を含まない言い回しの上書きだけ (`validate:config` の seo-hand-written-fact が止める)
   */
  seoTitle?: string;
  seoDescription?: string;
  /**
   * 値から作る説明文の後ろに付ける断りの 1 文 (例: 「博物館類似施設は含みません。」)。年と値は書かない。
   * seoDescription を書いた指標では使わない
   */
  seoNote?: string;
  /** 表示用 ON/OFF */
  isActive?: boolean;
}

/** registry へ登録される record 型 */
export type MetricRegistry = Record<string, MetricConfig>;
