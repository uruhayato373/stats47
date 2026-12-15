import { resolve } from "node:path";

import { authoredNormalizationType, isAuthoredRatioOption } from "@stats47/types";
import { describe, expect, it } from "vitest";

// 率の判定は指標の生成器と同じ部品を使う (手で同期する二重管理にしない)
// @ts-expect-error — 素の node 用の JS (型定義なし)。mirror-parity.test.ts と同じ形で意図的に import する
import { isOfficialRate } from "../estat/ssds-rate-name.mjs";
import { METRICS_REGISTRY } from "../registry";

const REPO_ROOT = resolve(__dirname, "../../../..");
const rateNameCache = new Map<string, Map<string, string>>();

/**
 * 社会・人口統計体系 (SSDS) の `#` 項目のうち、公式の項目名が分母 (人口10万人当たり・1事業所当たり等) を
 * 名乗るものは、算式で割り終えた率である。そこへ人口・面積の換算を選べると、率をさらに割る二重換算になる。
 * 分母の根拠は題名や key の接尾辞ではなく、e-Stat が公表する項目名だけを使う
 * (memory feedback_ssds_denominator_evidence、METRIC-CLINIC-PER-100K-UNIT-01)。
 */
function ssdsRatesWithNormalization() {
  const checked: string[] = [];
  const violations: string[] = [];
  for (const [key, config] of Object.entries(METRICS_REGISTRY)) {
    const source = config.source;
    if (source.kind !== "estat") continue;
    const code = (source as { cdCat01?: unknown }).cdCat01;
    const statsDataId = (source as { statsDataId?: unknown }).statsDataId;
    if (typeof code !== "string" || typeof statsDataId !== "string") continue;
    if (!isOfficialRate(REPO_ROOT, { statsDataId, cdCat01: code }, rateNameCache)) continue;
    checked.push(key);
    // series (別の指標の公表値を出す見方) は割り算をしないので対象外。人口・面積で割る選択肢だけを数える
    const options = (config.calculation?.normalizationOptions ?? []).filter(isAuthoredRatioOption);
    if (options.length > 0) violations.push(`${key} (${statsDataId} ${code}): ${options.map(authoredNormalizationType).join(",")}`);
  }
  return { checked, violations };
}

describe("SSDS の率は人口・面積の換算を重ねない", () => {
  it("公式の項目名が「…当たり」の # 項目は normalizationOptions を持たない", () => {
    const { violations } = ssdsRatesWithNormalization();
    expect(violations).toEqual([]);
  });

  it("検査が空振りしていない (対象の率が多数見つかり、一般診療所数も含む)", () => {
    const { checked } = ssdsRatesWithNormalization();
    expect(checked.length).toBeGreaterThan(150);
    expect(checked).toContain("general-clinic-count-per-100k");
  });

  it("# 項目でも名前が分母を名乗らない実数は換算の選択肢を保つ (取り違え防止)", () => {
    // 外国人人口の実数 A1700 は SSDS の # 項目ではなく、率 #A01601 と別系列
    expect(METRICS_REGISTRY["foreign-resident-count"].calculation?.normalizationOptions?.length).toBeGreaterThan(0);
  });
});

/**
 * SSDS 以外も含め、指標の定義そのものが「割り終えた値」と言っているもの (分母の型 `denominator` を宣言している、
 * または単位が「人口10万対」のように分母を名乗る)。傷病別の受療率 25 指標が単位「人（人口10万対）」のまま
 * 「面積100km²当たり」を本番に出していた (2026-12-15)。
 */
const UNIT_WITH_DENOMINATOR = /[千万]対/;

function declaredRatesWithNormalization(): string[] {
  return Object.entries(METRICS_REGISTRY)
    .filter(([, config]) => (config.denominator !== undefined && config.denominator !== "none") || UNIT_WITH_DENOMINATOR.test(config.unit))
    .filter(([, config]) => (config.calculation?.normalizationOptions ?? []).some(isAuthoredRatioOption))
    .map(([key]) => key)
    .sort();
}

describe("分母を宣言した指標は人口・面積の換算を重ねない", () => {
  it("人口・面積で割る選択肢を持つ指標が無い", () => {
    expect(declaredRatesWithNormalization()).toEqual([]);
  });

  it("受療率 (患者調査) は換算の選択肢を持たない", () => {
    const rates = Object.entries(METRICS_REGISTRY).filter(([key]) => /^treatment-rate-|^(?:in|out)patient-rate-per-100k$/.test(key));
    expect(rates.length).toBeGreaterThanOrEqual(28);
    expect(rates.filter(([, config]) => config.calculation?.normalizationOptions).map(([key]) => key)).toEqual([]);
  });
});

/** 題か副題が平均値・1 単位あたりの値と名乗る指標。県の人口や面積で割っても意味のある量にならない */
const AVERAGE_NAME = /平均|当たり|あたり|給与額$|給料月額$|死亡率$|度数率$|標準価格|^年間..日数$/;

describe("換算の単位と対象 (LOCAL-DEBT-METRIC-NOTE-01)", () => {
  const ratioOptions = Object.entries(METRICS_REGISTRY).flatMap(([key, config]) =>
    (config.calculation?.normalizationOptions ?? []).filter(isAuthoredRatioOption).map((option) => ({ key, config, option }))
  );

  it("換算の単位は、元の単位で始まる (金額の指標が「件/10万人」と出ていた)", () => {
    expect(ratioOptions.length).toBeGreaterThan(500);
    expect(ratioOptions.filter(({ config, option }) => !option.unit.startsWith(`${config.unit}/`)).map(({ key, option }) => `${key}: ${option.unit}`)).toEqual([]);
  });

  it("平均値・1 単位あたりの値は、人口・面積で割る選択肢を持たない (平均年収が「万円/10万人」と出ていた)", () => {
    const averages = ratioOptions.filter(({ config }) => AVERAGE_NAME.test(config.title) || AVERAGE_NAME.test(config.subtitle ?? ""));
    expect([...new Set(averages.map(({ key }) => key))]).toEqual([]);
  });
});
