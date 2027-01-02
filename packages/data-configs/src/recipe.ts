/**
 * データ取得レシピ (MetricRecipe) — 「その値がどう作られたか」の機械可読な単一定義。
 *
 * ## なぜ要るか
 *
 * 配信データの正しさは出典 (statsDataId) だけでは決まらない。**分類軸の pin (cdCat01-05)・
 * tab の選択・線形結合・軸合算・時間粒度・地域軸の形**が揃って初めて決まる。
 * 2026-07-30 に 194 metric が「出典は正しいが軸を絞り忘れて別系列の合計を配信していた」
 * 事故を起こしたのはこのためで、出典だけを R2 に焼いても再現性は得られない。
 *
 * ## 設計原則: 両端で同一定義
 *
 * `buildRecipe` を **値を書く側 (page-data-batch)・item を組む側 (builder)・監査側** が
 * そろって import する。手選びのコピーを作らないので、片方だけ更新して食い違うことが
 * 構造的に起きない (`shape-gate.ts` / `expected-empty.ts` と同じパターン)。
 *
 * ## SSOT は git TS のまま
 *
 * R2 に焼くのは「この値を書いた時点の config から機械生成したコピー」であって真実源では
 * ない。監査 (検査 k) が `meta.recipe.configHash` と現在の config から作った hash を
 * 突き合わせ、ズレていれば「R2 が stale」と判定する。
 *
 * ## `years` を含めない理由
 *
 * レシピは **クエリと変換** を表す。取得年窓 (`config.years`) を hash に含めると、
 * 年を 1 年伸ばしただけで全件が「不整合」になり、「config が壊れている」と
 * 「新しい年のデータをまだ取っていない」が混ざる。後者は data-refresh の仕事で、
 * カバレッジは `meta.yearRange` と shape-gate が別に見ている。
 */

import type { AreaCoverage } from "./area-axis";
import { isAreaRemap, type AreaRemap, type CompoundNameField, type EstatCategoryAxis, type EstatSource, type MetricConfig, type SourceConfig } from "./types";

/** e-Stat API へそのまま渡せる flat なクエリ部 (spread しても安全) */
export interface EstatQueryParams {
  statsDataId: string;
  cdCat01?: string;
  cdCat02?: string;
  cdCat03?: string;
  cdCat04?: string;
  cdCat05?: string;
  cdCat06?: string;
  cdCat07?: string;
  cdCat08?: string;
  cdCat09?: string;
  cdArea?: string;
  cdTab?: string;
}

/**
 * `RecipeOps.retained` の 1 件。e-Stat の外の取り込みが公開中の値に入れた年を、e-Stat の取り込みが残す
 * (`SupplementalSource.source.kind: "retained-published"`)。値はその年の出典で表示する。
 */
export interface RetainedOp {
  years: number[];
  /** 値を作る取り込み (external-metric-ingest.yml の選択肢) */
  ingest: string;
  source: { name: string; url: string };
  /** 出典の行で年に付ける語 (指標の yearFormat。fiscal は「年度」) */
  yearSuffix: "年" | "年度";
}

/** `RecipeOps.supplements` の 1 件 */
export interface SupplementOp {
  years: number[];
  estatParams: EstatQueryParams;
  areaAxis?: AreaAxisOp;
  /** 補完の値を 1 県 1 枚の表の束から取る (`SupplementalSource.source.areaTables`) */
  areaTables?: string;
  /** 補完の表の複数 tab の線形結合 (`SupplementalSource.source.tabCombination`)。cdTab で整列した正準形 */
  tabCombination?: ReadonlyArray<{ cdTab: string; factor: number }>;
  /** 補完の表で同じ軸のコードを合算する (`SupplementalSource.source.axisSum`)。コードは整列した正準形 */
  axisSum?: { axis: EstatAxis; codes: string[] };
  /** 補完の表から率を作る軸 (`SupplementalSource.source.axisRatio`)。コードは整列した正準形 */
  axisRatio?: { axis: EstatAxis; numeratorCodes: string[]; denominatorCodes: string[] };
  /** 補完の表が年計以外 (月次・年度) を同居させるとき年計だけ採る (`SupplementalSource.source.timeScope`) */
  timeScope?: "annual";
  /** 県庁所在市の値を都道府県へ写す方式 (`SupplementalSource.areaRemap`) */
  areaRemap?: AreaRemap;
  /** 補完の表だけの換算倍率 (`SupplementalSource.valueScale`)。配信値を変えるので載せる */
  valueScale?: number;
  /** 補完の表の値の書き方 (`SupplementalSource.valueNotation`)。配信値を変えるので載せる */
  valueNotation?: "hours-minutes";
  /** 補完を当てる対象 (`SupplementalSource.entities`)。未指定なら県と市の両方 */
  entities?: ("prefecture" | "city")[];
}

/**
 * 宣言的な変換部。1 回のクエリでは再現できない演算がここに入る。
 * これが 1 つでもあれば `derived: true` になり、オンデマンド経路は e-Stat を叩かず
 * 正典 (`app/stats/<key>/values.json`) から読む。
 */
export interface RecipeOps {
  /** 複数 tab の線形結合 (例: 年収 = 月額 × 12 + 賞与 × 1) */
  tabCombination?: ReadonlyArray<{ cdTab: string; factor: number }>;
  /** 指定軸のメンバー合算 (総数コードが無い / 一部県にしか出ない軸用) */
  axisSum?: { axis: EstatAxis; codes: readonly string[] };
  /** 同一軸のメンバーから率を作る (分子の和 / 分母の和 × 100)。1 コードでも配列 */
  axisRatio?: { axis: EstatAxis; numeratorCodes: readonly string[]; denominatorCodes: readonly string[] };
  /** 年計のみ採用 (月次・四半期を同じ表に持つ統計用) */
  timeScope?: "annual";
  /**
   * 金額単位族の換算倍率 (原単位 → config.unit)。`10^k` のみ。
   *
   * `tabCombination.factor` と違い**配信される値そのものを変える**ので必ずレシピに載せる。
   * 宣言を直せば configHash が動き、監査 (検査 k) が「R2 が stale」と自動検出する。
   */
  valueScale?: number;
  /** 0 を欠測として読む (`EstatSource.zeroAsMissing`)。配信値を変えるので載せる */
  zeroAsMissing?: true;
  /**
   * 推計の人数で順位から外す県・年を決める (`EstatSource.sampleCount`)。
   * 配信される順位と参考値が変わるのでレシピに載せる (宣言を足すと configHash が動き、再取得の対象になる)。
   */
  sampleCount?: { cdTab: string; factor: number; minimum: number };
  /** 地域が area 軸ではなく cat 軸に入っている表の写像 */
  areaAxis?:
    | { axis: EstatCategoryAxis | "area"; scheme: "seq-pref" | "name"; coverage?: AreaCoverage; yearOffset?: number; rowGroup?: string }
    | { axis: EstatCategoryAxis; scheme: "seq-municipality" }
    | { axis: EstatCategoryAxis; scheme: "code-name" }
    | { axis: EstatCategoryAxis | "area"; scheme: "bureau" }
    | { axis: EstatCategoryAxis; scheme: "compound-name"; separator: string; fields: readonly CompoundNameField[]; classCode: string; yearOffset?: number };
  /** 1 県 1 枚の表の束 (`EstatSource.areaTables`)。1 回のクエリでは全県の値が取れない */
  areaTables?: string;
  /** 県庁所在市 → 都道府県 写像 (家計調査の地域コードか、市区町村コード 5 桁)。`single-prefecture-region` は県 1 つだけの地方の行を県へ写し、`prefecture-code-offset-2` は 2 つずれた県コードを戻す */
  areaRemap?: AreaRemap;
  /**
   * 指定年を別表から補う (`MetricConfig.supplementalSources`)。
   * 主出典の単発クエリではその年が取れないので、あれば derived になる。
   */
  supplements?: ReadonlyArray<SupplementOp>;
  /** e-Stat の外の取り込みが入れた年を残す (`supplementalSources` の retained-published) */
  retained?: ReadonlyArray<RetainedOp>;
  /**
   * 他 metric から計算して作る値 (`fetcherKey:"calculated"`)。
   *
   * ★ここに入れる理由: 期間換算 (`periodAlign`) や `scaleFactor` を変えると**配信される
   * 数値そのものが変わる**のに、`buildOps` が source しか見ていなかったので configHash が
   * 動かず、監査 (検査 k) が R2 の stale を検出できなかった。演算の一部としてレシピに
   * 載せることで、宣言を直せば自動的に「再生成が要る」と検出される。
   */
  calc?: {
    type: "ratio" | "per_capita" | "subtraction";
    numeratorKey: string;
    denominatorKey?: string;
    periodAlign?: { numerator: string; denominator: string; result: string };
    scaleFactor?: number;
    /** 書き込み時の丸め桁 (値が変わるのでレシピに含める) */
    decimalPlaces?: number;
  };
}

export type EstatAxis = EstatCategoryAxis | "tab" | "area";

/** external / mlit の再取得キー (機械再取得できる source だけが値を持つ) */
export interface RefetchKeys {
  statsDataId?: string;
  cdCat01?: string;
  ksjDataId?: string;
  ksjVersion?: string;
  resourceId?: string;
  /** 手動抽出 (fetcherKey:"manual") の一次資料 URL */
  sourceUrl?: string;
  /** 同じ資料内のページ・列・単位・履歴ソースを識別する抽出仕様の指紋 */
  extractionHash?: string;
}

export interface MetricRecipe {
  /** 取り込み経路。kakei-chousa も estat 経路に写るが、写像の存在を残すため kind は保つ */
  kind: SourceConfig["kind"];
  /** e-Stat 系のみ。オンデマンド消費者はこれ **だけ** を spread する */
  estatParams?: EstatQueryParams;
  /** 宣言演算。無ければ省略 */
  ops?: RecipeOps;
  /** 宣言演算があるか = 単発クエリで再現不能か */
  derived: boolean;
  /** external / mlit の再取得キー */
  refetch?: RefetchKeys;
  /** external のみ */
  fetcherKey?: string;
  /** config から機械導出したレシピの指紋 (非暗号学的・ドリフト検知用) */
  configHash: string;
}

// ---------------------------------------------------------------------------
// 正準化 + hash
// ---------------------------------------------------------------------------

/**
 * プロトタイプ汚染を起こすキー。
 *
 * ★任意入力のキーを `{}` へ書き戻す関数でこれらを弾かないと、`__proto__` を含む JSON が
 * オブジェクトのプロトタイプを書き換える (CodeQL の prototype-pollution-utility)。
 * 本モジュールは R2 payload 由来の JSON を扱うので、実際に到達しうる経路がある。
 */
const POLLUTING_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * 決定的直列化。オブジェクトのキーを再帰的に整列し、undefined を落とす。
 *
 * 配列は順序を保つ。順序が意味を持たない配列 (`axisSum.codes` / `tabCombination`) は
 * **buildRecipe 側で整列済み**なので、ここで特別扱いしない (正準形は recipe そのもの)。
 *
 * 出力は `Object.create(null)` 由来のプロトタイプ無しオブジェクト。任意のキーを
 * 書き戻す再帰ユーティリティなので、プロトタイプを持たせない + 汚染キーを落とす、の
 * 二重で防ぐ (`JSON.stringify` はプロトタイプ無しオブジェクトをそのまま直列化できる)。
 */
function canonicalize(value: unknown): unknown {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const out = Object.create(null) as Record<string, unknown>;
  for (const key of Object.keys(value as Record<string, unknown>).sort()) {
    if (POLLUTING_KEYS.has(key)) continue;
    const v = (value as Record<string, unknown>)[key];
    if (v === undefined) continue;
    out[key] = canonicalize(v);
  }
  return out;
}

const FNV_PRIME_32 = 0x01000193;
const FNV_OFFSET_32 = 0x811c9dc5;
/** 2 本目のパス用に別のオフセット (同じ入力で同じ値にならないようにする) */
const FNV_OFFSET_32_ALT = 0x9dc5811c;

function fnv1a32(bytes: Uint8Array, offset: number): number {
  let hash = offset >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    hash = (hash ^ bytes[i]) >>> 0;
    hash = Math.imul(hash, FNV_PRIME_32) >>> 0;
  }
  return hash >>> 0;
}

/**
 * 64 bit の指紋 → 16 桁 hex。FNV-1a 32bit を 2 本 (別オフセット・順方向と逆方向) 走らせて連結する。
 *
 * ★暗号学的ハッシュではない。用途は「config が変わったか」のドリフト検知だけで、
 * 攻撃者が衝突を作る動機が無い (実 registry 2,295 件で衝突ゼロを機械検証している)。
 *
 * ## 実装上の制約
 *
 * - **node:crypto を使わない**: この関数は Cloudflare Workers バンドルに載りうる
 *   `packages/ranking` からも import される。同期 API の互換を実行環境に依存させない。
 * - **BigInt リテラルを使わない**: 素直な 64bit FNV-1a は BigInt が要るが、リポジトリの
 *   tsconfig target が ES2020 未満のパッケージがあり `TS2737` になる。target を横断で
 *   引き上げるより、32bit 2 本で同じ出力幅を作る方が影響範囲が小さい。
 * - **UTF-8 バイト列で回す**: JS の code unit だと絵文字・サロゲートで環境差が出うる。
 */
export function hash64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const forward = fnv1a32(bytes, FNV_OFFSET_32);
  // 逆順で 2 本目を回し、前半と後半の相関を減らす
  const backward = fnv1a32(bytes.slice().reverse(), FNV_OFFSET_32_ALT);
  return forward.toString(16).padStart(8, "0") + backward.toString(16).padStart(8, "0");
}

/** recipe (configHash 抜き) の正準 JSON */
export function canonicalRecipeJson(recipe: Omit<MetricRecipe, "configHash">): string {
  return JSON.stringify(canonicalize(recipe));
}

// ---------------------------------------------------------------------------
// buildRecipe
// ---------------------------------------------------------------------------

function pickString(source: Record<string, unknown>, key: string): string | undefined {
  const v = source[key];
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

/** 地域を cat 軸に持つ表の写像 (レシピの正準形)。coverage は宣言したときだけ載せる */
type AreaAxisOp = NonNullable<RecipeOps["areaAxis"]>;

/**
 * coverage は宣言したときだけ載せる。未宣言の既存 metric の configHash を動かさないため
 * (`valueScale: 1` をレシピに載せないのと同じ理由)。
 */
function buildAreaAxisOp(areaAxis: NonNullable<EstatSource["areaAxis"]>): AreaAxisOp {
  if (areaAxis.scheme === "compound-name") {
    // 区切りと各部分の役割の順序は写像そのものなので、並べ替えずにそのまま載せる
    return {
      axis: areaAxis.axis,
      scheme: areaAxis.scheme,
      separator: areaAxis.separator,
      fields: [...areaAxis.fields],
      classCode: areaAxis.classCode,
      ...(areaAxis.yearOffset ? { yearOffset: areaAxis.yearOffset } : {}),
    };
  }
  if (areaAxis.scheme === "seq-municipality" || areaAxis.scheme === "code-name") return { axis: areaAxis.axis, scheme: areaAxis.scheme };
  if (areaAxis.scheme === "bureau") return { axis: areaAxis.axis, scheme: areaAxis.scheme };
  return {
    axis: areaAxis.axis,
    scheme: areaAxis.scheme,
    ...(areaAxis.coverage ? { coverage: areaAxis.coverage } : {}),
    ...(areaAxis.yearOffset ? { yearOffset: areaAxis.yearOffset } : {}),
    ...(areaAxis.rowGroup ? { rowGroup: areaAxis.rowGroup } : {}),
  };
}

/** 保存済みレシピの coverage を読む。知らない形は捨てて、写像側の「47 県そろうこと」の検査に任せる */
function normalizeCoverage(value: unknown): AreaCoverage | undefined {
  if (value === "coastal" || value === "except-okinawa") return value;
  const missing = (value as { missing?: unknown } | undefined)?.missing;
  return Array.isArray(missing) && missing.every((name) => typeof name === "string") ? { missing } : undefined;
}

const COMPOUND_FIELDS: ReadonlySet<string> = new Set<CompoundNameField>(["time", "year", "area", "areaName", "class", "className"]);

function parseAreaAxisOp(value: Record<string, unknown>): AreaAxisOp | undefined {
  const axis = parseAxis(value.axis);
  const scheme = value.scheme;
  if (!axis || axis === "tab") return undefined;
  if (scheme === "bureau") return buildAreaAxisOp({ axis, scheme });
  if (scheme === "seq-pref" || scheme === "name") {
    return buildAreaAxisOp({ axis, scheme, coverage: normalizeCoverage(value.coverage), yearOffset: typeof value.yearOffset === "number" ? value.yearOffset : undefined, rowGroup: pickString(value, "rowGroup") });
  }
  if (axis === "area") return undefined;
  if (scheme === "compound-name") {
    const fields = Array.isArray(value.fields) ? value.fields : [];
    if (
      typeof value.separator !== "string" || !value.separator ||
      typeof value.classCode !== "string" || !value.classCode ||
      fields.length === 0 || !fields.every((f) => typeof f === "string" && COMPOUND_FIELDS.has(f))
    ) {
      return undefined;
    }
    return buildAreaAxisOp({
      axis,
      scheme,
      separator: value.separator,
      fields: fields as CompoundNameField[],
      classCode: value.classCode,
      yearOffset: typeof value.yearOffset === "number" ? value.yearOffset : undefined,
    });
  }
  if (scheme === "seq-municipality" || scheme === "code-name") return buildAreaAxisOp({ axis, scheme });
  return undefined;
}

function buildEstatParams(
  src: Partial<Record<string, unknown>> & { statsDataId?: unknown },
): EstatQueryParams | undefined {
  const statsDataId = pickString(src as Record<string, unknown>, "statsDataId");
  if (!statsDataId) return undefined;
  const s = src as Record<string, unknown>;
  return stripUndefined({
    statsDataId,
    cdCat01: pickString(s, "cdCat01"),
    cdCat02: pickString(s, "cdCat02"),
    cdCat03: pickString(s, "cdCat03"),
    cdCat04: pickString(s, "cdCat04"),
    cdCat05: pickString(s, "cdCat05"),
    cdCat06: pickString(s, "cdCat06"),
    cdCat07: pickString(s, "cdCat07"),
    cdCat08: pickString(s, "cdCat08"),
    cdCat09: pickString(s, "cdCat09"),
    cdArea: pickString(s, "cdArea"),
    cdTab: pickString(s, "cdTab"),
  }) as EstatQueryParams;
}

/**
 * undefined のキーを落とす。汚染キーも落とす (canonicalize と同じ理由)。
 *
 * ここは呼び元がリテラルキーしか渡さないが、汎用ユーティリティの形をしているので
 * 将来任意キーを渡されても壊れないようにしておく。
 */
function stripUndefined<T extends object>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (POLLUTING_KEYS.has(k)) continue;
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

type CalcType = NonNullable<RecipeOps["calc"]>["type"];

/** 命名ゆれを含む自由文字列 → 実行できる計算種別。未知は undefined (= calc を焼かない) */
function asCalcType(raw: unknown): CalcType | undefined {
  return raw === "ratio" || raw === "per_capita" || raw === "subtraction" ? raw : undefined;
}

function buildOps(config: MetricConfig): RecipeOps | undefined {
  const s = config.source;
  const ops: RecipeOps = {};

  if (s.kind === "estat") {
    if (s.tabCombination?.length) {
      // 線形結合は可換なので cdTab で整列して正準形にする
      ops.tabCombination = [...s.tabCombination]
        .map((t) => ({ cdTab: t.cdTab, factor: t.factor }))
        .sort((a, b) => a.cdTab.localeCompare(b.cdTab));
    }
    if (s.axisSum) {
      // 合算も可換なのでコードを整列する
      ops.axisSum = { axis: s.axisSum.axis, codes: [...s.axisSum.codes].sort() };
    }
    if (s.axisRatio) {
      // 分子・分母とも和なのでコードを整列して正準形にする
      ops.axisRatio = {
        axis: s.axisRatio.axis,
        numeratorCodes: [...s.axisRatio.numeratorCodes].sort(),
        denominatorCodes: [...s.axisRatio.denominatorCodes].sort(),
      };
    }
    if (s.timeScope) ops.timeScope = s.timeScope;
    // 1 は「換算しない」= 未宣言と同じなので載せない (既存 2,000 件超の configHash を動かさない)
    if (typeof s.valueScale === "number" && Number.isFinite(s.valueScale) && s.valueScale !== 1) {
      ops.valueScale = s.valueScale;
    }
    if (s.zeroAsMissing) ops.zeroAsMissing = true;
    if (s.areaAxis) ops.areaAxis = buildAreaAxisOp(s.areaAxis);
    if (s.areaTables) ops.areaTables = s.areaTables;
    if (s.areaRemap) ops.areaRemap = s.areaRemap;
    if (s.sampleCount) {
      ops.sampleCount = { cdTab: s.sampleCount.cdTab, factor: s.sampleCount.factor, minimum: s.sampleCount.minimum };
    }
  }

  if (s.kind === "kakei-chousa") {
    // 家計調査は県庁所在市の値を都道府県へ写す (page-data-batch の remapKakeiAreas)。
    // 単発クエリの生値とは違うので必ずレシピに残す。
    ops.areaRemap = "kakei-capital-city";
    // filter.axisSum (品目合算) は estat と同じ経路で fetch されるので同じ正準形で残す
    const axisSum = (s.filter as { axisSum?: unknown } | undefined)?.axisSum;
    if (isRecord(axisSum)) {
      const axis = parseAxis(axisSum.axis);
      const codes = parseCodeList(axisSum.codes);
      if (axis && codes.length > 0) ops.axisSum = { axis, codes: [...codes].sort() };
    }
    const axisRatio = (s.filter as { axisRatio?: unknown } | undefined)?.axisRatio;
    if (isRecord(axisRatio)) {
      const axis = parseAxis(axisRatio.axis);
      const numeratorCodes = parseCodeList(axisRatio.numeratorCodes);
      const denominatorCodes = parseCodeList(axisRatio.denominatorCodes);
      if (axis && numeratorCodes.length > 0 && denominatorCodes.length > 0) {
        ops.axisRatio = { axis, numeratorCodes: [...numeratorCodes].sort(), denominatorCodes: [...denominatorCodes].sort() };
      }
    }
  }

  const supplements = (config.supplementalSources ?? [])
    .map((sup) => {
      // 公開中の年を引き継ぐ補完 (retained-published) は e-Stat への問い合わせも変換も持たないので指紋に入れない
      if (sup.source.kind !== "estat") return undefined;
      const src = sup.source;
      const estatParams = buildEstatParams(src as unknown as Record<string, unknown>);
      if (!estatParams) return undefined;
      const years = [...sup.years].sort((a, b) => a - b);
      const op: SupplementOp = { years, estatParams };
      if (src.areaAxis) op.areaAxis = buildAreaAxisOp(src.areaAxis);
      if (src.areaTables) op.areaTables = src.areaTables;
      if (src.tabCombination?.length) op.tabCombination = [...src.tabCombination].map((c) => ({ cdTab: c.cdTab, factor: c.factor })).sort((x, y) => x.cdTab.localeCompare(y.cdTab));
      if (src.axisSum) op.axisSum = { axis: src.axisSum.axis, codes: [...src.axisSum.codes].sort() };
      const ratio = src.axisRatio;
      if (ratio) op.axisRatio = { axis: ratio.axis, numeratorCodes: [...ratio.numeratorCodes].sort(), denominatorCodes: [...ratio.denominatorCodes].sort() };
      if (src.timeScope === "annual") op.timeScope = "annual";
      if (sup.areaRemap) op.areaRemap = sup.areaRemap;
      if (typeof sup.valueScale === "number" && Number.isFinite(sup.valueScale) && sup.valueScale !== 1) op.valueScale = sup.valueScale;
      if (sup.valueNotation) op.valueNotation = sup.valueNotation;
      if (sup.entities && sup.entities.length > 0) op.entities = [...sup.entities].sort();
      return op;
    })
    .filter((sup) => sup !== undefined) as SupplementOp[];
  if (supplements.length > 0) ops.supplements = supplements;
  const retained = (config.supplementalSources ?? []).flatMap((sup): RetainedOp[] =>
    sup.source.kind === "retained-published"
      ? [{ years: [...sup.years].sort((a, b) => a - b), ingest: sup.source.ingest, source: { name: sup.source.displayName, url: sup.source.url }, yearSuffix: config.yearFormat === "fiscal" ? "年度" : "年" }]
      : []);
  if (retained.length > 0) ops.retained = retained;

  // 計算型 (fetcherKey:"calculated") — 分子・分母から作る値。
  // ★対象を calculated fetcher に絞るのは、estat metric の `calculation` が
  //   ランタイム正規化 (per_population 等) の設定であって app/stats の値を作らないため。
  //   全 metric に広げると 2,000 件超の configHash が一斉に動き、drift の意味が消える。
  if (s.kind === "external" && s.fetcherKey === "calculated") {
    const c = config.calculation;
    const type = asCalcType(c?.type);
    const numeratorKey = c?.numeratorKey;
    if (c && type && numeratorKey) {
      ops.calc = stripUndefined({
        type,
        numeratorKey,
        denominatorKey: c.denominatorKey,
        periodAlign: c.periodAlign
          ? {
              numerator: c.periodAlign.numerator,
              denominator: c.periodAlign.denominator,
              result: c.periodAlign.result,
            }
          : undefined,
        scaleFactor: c.scaleFactor,
        decimalPlaces: config.display?.decimalPlaces,
      });
    }
  }

  return Object.keys(ops).length > 0 ? ops : undefined;
}

function buildRefetch(config: MetricConfig): RefetchKeys | undefined {
  const s = config.source;
  if (s.kind === "mlit") {
    return stripUndefined({ resourceId: s.resourceId });
  }
  if (s.kind !== "external") return undefined;

  const cfg = (s.config ?? {}) as Record<string, unknown>;
  const nestedEstat = (cfg.estat ?? {}) as Record<string, unknown>;
  const provenance = (cfg.provenance ?? {}) as Record<string, unknown>;

  const refetch = stripUndefined({
    statsDataId: pickString(cfg, "statsDataId") ?? pickString(nestedEstat, "statsDataId"),
    cdCat01: pickString(cfg, "cdCat01") ?? pickString(nestedEstat, "cdCat01"),
    ksjDataId: pickString(cfg, "ksjDataId"),
    ksjVersion: pickString(cfg, "ksjVersion"),
    sourceUrl: pickString(provenance, "pdfUrl") ?? pickString(provenance, "url"),
    extractionHash: s.fetcherKey === "manual" && isRecord(cfg.extraction)
      ? hash64(JSON.stringify(canonicalize(cfg.extraction)))
      : undefined,
  });

  return Object.keys(refetch).length > 0 ? refetch : undefined;
}

/**
 * MetricConfig → MetricRecipe。純関数・決定的。
 *
 * ★この関数だけがレシピを作る。取り込み・builder・監査が同じ結果を得ることが
 * 「値の隣のレシピ = 現在の config」という不変条件の土台になる。
 */
export function buildRecipe(config: MetricConfig): MetricRecipe {
  const s = config.source;

  let estatParams: EstatQueryParams | undefined;
  if (s.kind === "estat") {
    estatParams = buildEstatParams(s as unknown as Record<string, unknown>);
  } else if (s.kind === "kakei-chousa") {
    // filter に statsDataId/cdCat01/cdCat02 が入る (nested な source:{name,url} は除外)
    estatParams = buildEstatParams((s.filter ?? {}) as Record<string, unknown>);
  }

  const ops = buildOps(config);
  const refetch = buildRefetch(config);

  const base: Omit<MetricRecipe, "configHash"> = stripUndefined({
    kind: s.kind,
    estatParams,
    ops,
    derived: ops !== undefined,
    refetch,
    fetcherKey: s.kind === "external" ? s.fetcherKey : undefined,
  });

  return { ...base, configHash: hash64(canonicalRecipeJson(base)) };
}

// ---------------------------------------------------------------------------
// parseRecipe (読み側)
// ---------------------------------------------------------------------------

const AXES = new Set<string>(["cat01", "cat02", "cat03", "cat04", "cat05", "cat06", "cat07", "cat08", "cat09", "tab", "area"]);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function optString(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

function parseAxis(v: unknown): EstatAxis | undefined {
  return typeof v === "string" && AXES.has(v) ? (v as EstatAxis) : undefined;
}

function parseCodeList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((c): c is string => typeof c === "string") : [];
}

function parseOps(value: unknown): RecipeOps | undefined {
  if (!isRecord(value)) return undefined;
  const ops: RecipeOps = {};

  if (Array.isArray(value.tabCombination)) {
    const parts = value.tabCombination
      .filter(isRecord)
      .map((t) => ({ cdTab: optString(t.cdTab), factor: t.factor }))
      .filter((t): t is { cdTab: string; factor: number } => Boolean(t.cdTab) && typeof t.factor === "number");
    if (parts.length > 0) ops.tabCombination = parts;
  }

  if (isRecord(value.axisSum)) {
    const axis = parseAxis(value.axisSum.axis);
    const codes = parseCodeList(value.axisSum.codes);
    if (axis && codes.length > 0) ops.axisSum = { axis, codes };
  }

  if (isRecord(value.axisRatio)) {
    const axis = parseAxis(value.axisRatio.axis);
    const numeratorCodes = parseCodeList(value.axisRatio.numeratorCodes);
    const denominatorCodes = parseCodeList(value.axisRatio.denominatorCodes);
    if (axis && numeratorCodes.length > 0 && denominatorCodes.length > 0) {
      ops.axisRatio = { axis, numeratorCodes, denominatorCodes };
    }
  }

  if (value.timeScope === "annual") ops.timeScope = "annual";

  if (typeof value.valueScale === "number" && Number.isFinite(value.valueScale) && value.valueScale !== 1) {
    ops.valueScale = value.valueScale;
  }
  if (value.zeroAsMissing === true) ops.zeroAsMissing = true;

  if (isRecord(value.areaAxis)) {
    const areaAxis = parseAreaAxisOp(value.areaAxis);
    if (areaAxis) ops.areaAxis = areaAxis;
  }

  const areaTables = optString(value.areaTables);
  if (areaTables) ops.areaTables = areaTables;

  if (isAreaRemap(value.areaRemap)) ops.areaRemap = value.areaRemap;

  if (isRecord(value.sampleCount)) {
    const cdTab = optString(value.sampleCount.cdTab);
    const { factor, minimum } = value.sampleCount;
    if (cdTab && typeof factor === "number" && typeof minimum === "number") ops.sampleCount = { cdTab, factor, minimum };
  }

  if (Array.isArray(value.supplements)) {
    const supplements: SupplementOp[] = [];
    for (const sup of value.supplements.filter(isRecord)) {
      const years = Array.isArray(sup.years) ? sup.years.filter((y): y is number => typeof y === "number") : [];
      const estatParams = isRecord(sup.estatParams) ? buildEstatParams(sup.estatParams) : undefined;
      if (years.length === 0 || !estatParams) continue;
      const areaAxis = isRecord(sup.areaAxis) ? parseAreaAxisOp(sup.areaAxis) : undefined;
      const op: SupplementOp = { years, estatParams };
      if (areaAxis) op.areaAxis = areaAxis;
      if (Array.isArray(sup.tabCombination)) {
        const parts = sup.tabCombination.filter(isRecord).flatMap((c) => (typeof c.cdTab === "string" && typeof c.factor === "number" ? [{ cdTab: c.cdTab, factor: c.factor }] : []));
        if (parts.length > 0) op.tabCombination = parts;
      }
      const supplementTables = optString(sup.areaTables);
      if (supplementTables) op.areaTables = supplementTables;
      if (isRecord(sup.axisSum)) {
        const axis = parseAxis(sup.axisSum.axis);
        const codes = parseCodeList(sup.axisSum.codes);
        if (axis && codes.length > 0) op.axisSum = { axis, codes: [...codes].sort() };
      }
      if (isRecord(sup.axisRatio)) {
        const axis = parseAxis(sup.axisRatio.axis);
        const numeratorCodes = parseCodeList(sup.axisRatio.numeratorCodes);
        const denominatorCodes = parseCodeList(sup.axisRatio.denominatorCodes);
        if (axis && numeratorCodes.length > 0 && denominatorCodes.length > 0) {
          op.axisRatio = { axis, numeratorCodes: [...numeratorCodes].sort(), denominatorCodes: [...denominatorCodes].sort() };
        }
      }
      if (sup.timeScope === "annual") op.timeScope = "annual";
      if (isAreaRemap(sup.areaRemap)) op.areaRemap = sup.areaRemap;
      if (typeof sup.valueScale === "number" && Number.isFinite(sup.valueScale) && sup.valueScale !== 1) op.valueScale = sup.valueScale;
      if (sup.valueNotation === "hours-minutes") op.valueNotation = sup.valueNotation;
      if (Array.isArray(sup.entities)) {
        const entities = sup.entities.filter((e): e is "prefecture" | "city" => e === "prefecture" || e === "city");
        if (entities.length > 0) op.entities = [...entities].sort();
      }
      supplements.push(op);
    }
    if (supplements.length > 0) ops.supplements = supplements;
  }

  if (Array.isArray(value.retained)) {
    const retained: RetainedOp[] = [];
    for (const r of value.retained.filter(isRecord)) {
      const years = Array.isArray(r.years) ? r.years.filter((y): y is number => typeof y === "number") : [];
      const ingest = optString(r.ingest);
      const name = isRecord(r.source) ? optString(r.source.name) : undefined;
      const url = isRecord(r.source) ? optString(r.source.url) : undefined;
      const yearSuffix = r.yearSuffix === "年度" ? "年度" : "年";
      if (years.length > 0 && ingest && name && url) retained.push({ years, ingest, source: { name, url }, yearSuffix });
    }
    if (retained.length > 0) ops.retained = retained;
  }

  if (isRecord(value.calc)) {
    const type = asCalcType(value.calc.type);
    const numeratorKey = optString(value.calc.numeratorKey);
    if (type && numeratorKey) {
      const pa = isRecord(value.calc.periodAlign) ? value.calc.periodAlign : undefined;
      ops.calc = stripUndefined({
        type,
        numeratorKey,
        denominatorKey: optString(value.calc.denominatorKey),
        periodAlign:
          pa && optString(pa.numerator) && optString(pa.denominator) && optString(pa.result)
            ? {
                numerator: pa.numerator as string,
                denominator: pa.denominator as string,
                result: pa.result as string,
              }
            : undefined,
        scaleFactor: typeof value.calc.scaleFactor === "number" ? value.calc.scaleFactor : undefined,
        decimalPlaces:
          typeof value.calc.decimalPlaces === "number" ? value.calc.decimalPlaces : undefined,
      });
    }
  }

  return Object.keys(ops).length > 0 ? ops : undefined;
}

const KINDS = new Set<string>(["estat", "kakei-chousa", "mlit", "external", "calculated"]);

/**
 * R2 payload から読んだ unknown → MetricRecipe。
 *
 * ★不正・未焼き込みは throw せず null を返す。旧 payload (レシピ以前) を読めなくすると
 * 全消費者が同時に壊れるため、「まだ焼かれていない」は監査の残数 (unbaked) として
 * 数えるだけにして、読み取りは degrade させる。
 */
export function parseRecipe(value: unknown): MetricRecipe | null {
  if (!isRecord(value)) return null;
  const kind = optString(value.kind);
  const configHash = optString(value.configHash);
  if (!kind || !KINDS.has(kind) || !configHash) return null;

  const params = isRecord(value.estatParams) ? value.estatParams : undefined;
  const statsDataId = params ? optString(params.statsDataId) : undefined;
  const estatParams: EstatQueryParams | undefined =
    params && statsDataId
      ? (stripUndefined({
          statsDataId,
          cdCat01: optString(params.cdCat01),
          cdCat02: optString(params.cdCat02),
          cdCat03: optString(params.cdCat03),
          cdCat04: optString(params.cdCat04),
          cdCat05: optString(params.cdCat05),
          cdCat06: optString(params.cdCat06),
          cdCat07: optString(params.cdCat07),
          cdCat08: optString(params.cdCat08),
          cdCat09: optString(params.cdCat09),
          cdArea: optString(params.cdArea),
          cdTab: optString(params.cdTab),
        }) as EstatQueryParams)
      : undefined;

  const refetchSrc = isRecord(value.refetch) ? value.refetch : undefined;
  const refetch = refetchSrc
    ? stripUndefined({
        statsDataId: optString(refetchSrc.statsDataId),
        cdCat01: optString(refetchSrc.cdCat01),
        ksjDataId: optString(refetchSrc.ksjDataId),
        ksjVersion: optString(refetchSrc.ksjVersion),
        resourceId: optString(refetchSrc.resourceId),
        sourceUrl: optString(refetchSrc.sourceUrl),
        extractionHash: optString(refetchSrc.extractionHash),
      })
    : undefined;

  return stripUndefined({
    kind: kind as MetricRecipe["kind"],
    estatParams,
    ops: parseOps(value.ops),
    derived: value.derived === true,
    refetch: refetch && Object.keys(refetch).length > 0 ? refetch : undefined,
    fetcherKey: optString(value.fetcherKey),
    configHash,
  }) as MetricRecipe;
}
