/**
 * 金額単位族のスケール整合判定 (純関数)。
 *
 * ## なぜ要るか
 *
 * e-Stat は**倍率を単位文字列に埋め込む** (賃金構造基本統計の tab 08/12 は `@unit=千円`、
 * 労働者数は `@unit=十人`)。取り込みは値をそのまま書き、`unit` は config の文字列を貼るだけなので、
 * config が「万円」と書いていても値は千円のまま配信される。2026-08-05 に職業別平均年収 39 件が
 * この状態で 10 倍過大表示になっていた (東京の調理従事者が 4,153.9「万円」)。
 *
 * shape-gate は「config.unit は表示都合の値で e-Stat の @unit と一致しない正当な例が多いため
 * メタとの突合はしない (誤検知の温床)」という設計をとっている。これは**任意単位についての一般論**
 * としては正しい。しかし金額だけを閉じた族として見れば、族内の関係は 10^k の 1 対 1 対応で
 * 決定的に決まる。よって「両方が金額族に解釈できるときに限り」突合する、と限定して上書きする。
 *
 * ## 判定に載せないもの (誤検知を出すゲートは運用で無効化されるため)
 *
 * - どちらかが族外・空・未提供 → スキップ。「人」「％」「時間」等は倍率の有無が文字列から確定できない
 * - `十人` `百人` のような**金額以外の倍率つき単位** → 今回は対象外。族の全数が不明なまま
 *   広げると誤検知が出る (同型のバグは起こりうるので、必要になったら族を足す)
 */

import { parseUnit } from "./unit/unit-semantics";

/**
 * 金額族として解釈できる unit なら 10 の指数 (円 = 0) を返す。族外・空・分母つきなら null。
 *
 * 桁の表は持たない。単位の正典 `unit/unit-semantics.ts` の `parseUnit` に委ねる
 * (`.claude/rules/unit-semantics-standards.md` §3「新しいスケール表をファイル内に書く」の禁止)。
 * 分母つき (「円（1人当たり）」等) は素の金額と換算しないので族外とする。
 */
export function moneyUnitExponent(unit: string | null | undefined): number | null {
  if (typeof unit !== "string" || unit.trim() === "") return null;
  // 「10億円」のように 10 の倍数を単位の頭に付けた原単位 (法人土地・建物基本調査など)
  const tens = /^(10+)(.*円)$/.exec(unit.trim().replace(/^1,000(?=.*円$)/, "1000"));
  const base = tens ? moneyUnitExponent(tens[2]) : null;
  if (tens && base !== null) return base + tens[1].length - 1;
  const parsed = parseUnit(unit);
  if (parsed.dimension !== "currency" || parsed.hasDenominator) return null;
  return parsed.scaleExponent;
}

export type MoneyUnitVerdict =
  /** どちらかが金額族外・未提供。判定しない */
  | { kind: "skip"; reason: "source-not-money" | "config-not-money" | "no-source-unit" }
  /** 期待スケールと宣言スケールが一致 */
  | { kind: "ok"; expectedScale: number }
  /** 不一致。`expectedScale` を宣言すれば直る */
  | {
      kind: "mismatch";
      sourceUnit: string;
      configUnit: string;
      declaredScale: number;
      expectedScale: number;
    };

/**
 * e-Stat の原単位 (`@unit`) と config の unit、宣言済み変換倍率の整合を見る。
 *
 * `declaredScale` は recipe の実効 scale (`valueScale ?? 1`)。tabCombination の factor は
 * **単位を変えない** (千円を 12 倍しても千円) ので数えない。
 */
export function checkMoneyUnitScale(params: {
  sourceUnit: string | null | undefined;
  configUnit: string | null | undefined;
  declaredScale: number;
}): MoneyUnitVerdict {
  const { sourceUnit, configUnit, declaredScale } = params;

  if (sourceUnit == null || String(sourceUnit).trim() === "") {
    return { kind: "skip", reason: "no-source-unit" };
  }
  const srcExp = moneyUnitExponent(sourceUnit);
  if (srcExp === null) return { kind: "skip", reason: "source-not-money" };
  const cfgExp = moneyUnitExponent(configUnit);
  if (cfgExp === null) return { kind: "skip", reason: "config-not-money" };

  // 原単位 10^src の値を 10^cfg 単位で表すには 10^(src-cfg) 倍する
  const expectedScale = 10 ** (srcExp - cfgExp);

  // 浮動小数の比較。10^-k は 2 進で厳密に表せないので相対誤差で見る
  const ok =
    Math.abs(declaredScale - expectedScale) <=
    Math.max(Math.abs(expectedScale), 1) * 1e-9;

  return ok
    ? { kind: "ok", expectedScale }
    : {
        kind: "mismatch",
        sourceUnit: String(sourceUnit).trim(),
        configUnit: String(configUnit).trim(),
        declaredScale,
        expectedScale,
      };
}

/**
 * 原単位の値を `config.unit` の単位へ換算する。
 *
 * `scale` は `EstatSource.valueScale` (未宣言なら 1 = 換算しない)。欠測 (null) は欠測のまま
 * — 0 を捏造しない。
 *
 * ## 浮動小数の後始末をここでやる理由
 *
 * `4153.9 * 0.1` は 2 進では `415.39000000000004` になる。そのまま R2 へ書くと配信 JSON に
 * 桁の詰まった数が並び、以後の照合 (blog の factual-check / ai-content の number-audit) が
 * 表示上の丸めと突き合わせるたびに誤差を吸収する羽目になる。倍率は `10^k` に限っているので、
 * 有効桁を 15 桁へ丸めれば元の精度を落とさずに 2 進の残差だけを消せる。
 */
export function applyValueScale(value: number | null, scale: number | undefined): number | null {
  if (value === null) return null;
  if (typeof scale !== "number" || !Number.isFinite(scale) || scale === 1) return value;
  const scaled = value * scale;
  if (!Number.isFinite(scaled)) return null;
  // 整数はそのまま (toPrecision(15) は 16 桁以上の整数を丸めてしまう)
  return Number.isInteger(scaled) ? scaled : Number(scaled.toPrecision(15));
}

/**
 * pin された分類コード 1 つが示す原単位。無ければ null。
 *
 * 商業動態統計の表 (0004032502 など) は `@unit` を持たず、「単位_db」という軸の項目名
 * (「百万円」「店」) に単位を書く。軸の名前が「単位」で始まるときだけ、項目名を単位として読む。
 */
export function pinnedClassUnit(
  axisName: string | null | undefined,
  item: { name?: string | null; unit?: string | null } | null | undefined,
): string | null {
  // 工業統計・商業統計・特定サービス産業実態調査は「出荷額（百万円）」「1事業所当たり［年間売上高］（万円）」と項目名に書く。
  // 分類に「組合」など別の単位が付いた表でも、項目名の金額の単位がその項目の値の単位になる
  const inParen = item?.name?.match(/（([^（）]+)）$/)?.[1];
  if (inParen && moneyUnitExponent(inParen) !== null) return inParen;
  // 全国物価統計は「１か月，円」と数量の単位を前に付ける
  const lastPart = item?.unit?.split("，").pop();
  if (lastPart && moneyUnitExponent(lastPart) !== null) return lastPart;
  if (item?.unit) return item.unit;
  // 経済構造実態調査は単位を項目名の末尾に書く (例「製造品出荷額等【百万円】」)。
  // 小売物価統計の【】は銘柄の補足なので、金額の単位として読めるものだけを使う
  const inName = item?.name?.match(/【([^【】]+)】$/)?.[1];
  if (inName && moneyUnitExponent(inName) !== null) return inName;
  // 企業活動基本調査は「売上高_百万円」と、項目名の最後の区切りに書く
  const inTail = item?.name?.match(/_([^_]+)$/)?.[1];
  if (inTail && moneyUnitExponent(inTail) !== null) return inTail;
  return axisName?.startsWith("単位") ? (item?.name ?? null) : null;
}

/**
 * pin されている軸の単位から、この metric の原単位を 1 つに決める。
 *
 * ## なぜ tab だけでは足りないか (2026-08-17 実測)
 *
 * e-Stat は `@unit` を tab 軸に置くとは限らない。**社会・人口統計体系** (`0000010xxx`) は
 * tab が「観測値」1 値で単位を持たず、単位は **cat01 (指標)** 側にある:
 *
 *   tab(観測値)   n=1  units=[]
 *   cat01(Ｃ 経済基盤) n=43 units=[％, 千円, 人, 万円, …]
 *
 * これらの config は `cdCat01: "#C0410101"` のように**指標コードを 1 つに pin している**ので、
 * そのコードの `@unit` を引けば原単位が確定する。tab しか見ていなかったため、金額 metric
 * 347 件中 293 件が「判定不能」に落ちていた (実測。widening 後は 17 件)。
 *
 * ## 決められないときは決めない
 *
 * pin されたコードが複数の異なる単位を持つ場合 (`ambiguous`) は、どれがその metric の値の
 * 単位か決定できない。片方を選ばず ambiguous を返す — 推測で選ぶと誤ったスケール宣言を
 * 招き、値が 10^k ずれる元の不具合を作り直すことになる。
 *
 * @param units pin された各軸のコードが持つ単位 (無ければ null/undefined)
 */
export function resolvePinnedSourceUnit(
  units: ReadonlyArray<string | null | undefined>,
): { kind: "ok"; unit: string } | { kind: "ambiguous"; units: string[] } | { kind: "none" } {
  const known = units
    .filter((u): u is string => typeof u === "string" && u.trim() !== "")
    .map((u) => u.trim());
  if (known.length === 0) return { kind: "none" };
  const distinct = [...new Set(known)];
  return distinct.length === 1
    ? { kind: "ok", unit: distinct[0] }
    : { kind: "ambiguous", units: distinct };
}

/**
 * 線形結合する tab がすべて同じ単位かを見る。
 *
 * 千円と十人は足せない。単位が混ざる結合は、係数が正しくても意味のない数になる。
 * 単位が取れない tab は判定から外す (取れたものだけで矛盾を見る)。
 */
export function checkCombinationUnitsAgree(
  units: ReadonlyArray<string | null | undefined>,
): { kind: "ok" | "skip" } | { kind: "mismatch"; units: string[] } {
  const known = units
    .filter((u): u is string => typeof u === "string" && u.trim() !== "")
    .map((u) => u.trim());
  if (known.length < 2) return { kind: "skip" };
  const distinct = [...new Set(known)];
  return distinct.length === 1 ? { kind: "ok" } : { kind: "mismatch", units: distinct };
}
