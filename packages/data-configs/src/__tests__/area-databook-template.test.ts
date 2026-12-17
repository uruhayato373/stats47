import { describe, expect, it } from "vitest";
import { AREA_DATABOOK_TEMPLATE } from "../area-databook/template";
import { METRICS_REGISTRY } from "../registry";
import { formatUnitForDisplay } from "../unit/unit-display";

/** 県ページ (/areas/<県>) の節の構成と文言の契約 (AREA-PAGE-LAYOUT-01)。 */
const sections = AREA_DATABOOK_TEMPLATE.sections;
const metricKeys = (value: unknown): string[] =>
  Array.isArray(value) ? value.flatMap(metricKeys)
    : value && typeof value === "object"
      ? Object.entries(value).flatMap(([k, v]) => (typeof v === "string" && /^(rankingKey|maleKey|femaleKey)$/.test(k) ? [v] : metricKeys(v)))
      : [];
/** 画面に出る文言だけを集める (選定の根拠 selection は出ない) */
const labels = (value: unknown): string[] =>
  Array.isArray(value) ? value.flatMap(labels)
    : value && typeof value === "object"
      ? Object.entries(value).flatMap(([k, v]) => (k === "selection" ? [] : typeof v === "string" ? (/^(title|shortLabel|label|description|note)$/.test(k) ? [v] : []) : labels(v)))
      : [];

describe("県データブックのひな型", () => {
  it("1 指標だけの節を作らない (数値のカードだけの節は 2 指標以上)", () => {
    const lonely = sections.filter((section) => section.blocks.every((block) => block.blockType === "ranked-kpi-grid") && new Set(metricKeys(section.blocks)).size < 2);
    expect(lonely.map((section) => section.title)).toEqual([]);
  });

  it("開発側の用語と生の単位を見出し・ラベルに出さない", () => {
    expect(labels(sections).filter((text) => /保存則|snapshot|canonical|lineage|SSDS|R2|metric|ｈａ|％|ｍ2|km2/i.test(text))).toEqual([]);
  });

  it("同じ量を 2 通りの単位の書き方で出さない", () => {
    const units = new Set(metricKeys(sections).map((key) => formatUnitForDisplay(METRICS_REGISTRY[key]?.unit)));
    for (const raw of ["t", "人口千対", "人口10万対", "人(人口10万対)", "％", "m2", "km2"]) expect(units.has(raw), raw).toBe(false);
    expect([...units].filter((unit) => unit === "箇所" || unit === "か所").length).toBeLessThan(2);
  });
});
