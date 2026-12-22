/**
 * 2026-10-12 独立レビューで判明した納品物の 4 不具合の回帰テスト。
 *  1. SOURCES.csv の注意事項 / LICENSE の出典表示が、e-Stat 以外の出典にも e-Stat と書く
 *  2. PowerPoint 使い方スライドの「data.csv を貼れば 47 県分」が、10 件しか参照しないグラフと食い違う
 *  3. SOURCES.csv の statsDataId が指標定義 (補完出典を含む) と食い違う
 *  4. 47 県すべて同値の列を別指標として数えている
 */
import { describe, it, expect } from "vitest";
import JSZip from "jszip";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { METRICS_REGISTRY } from "@stats47/data-configs";
import { loadPackSnapshotDatasets } from "../src/data/pack-snapshot";
import type { Dataset } from "../src/data/dataset";
import { renderLicenseText } from "../src/licenses/license-text";
import { buildDatabook } from "../src/build/build-databook";
import { barAxisMin, barLabelFormat, buildDatabookPptx, buildProductPptx, TABLE_COL_W, titleFontSize } from "../src/generators/pptx";
import { syntheticGeometry } from "./helpers/synthetic-geometry";
import { ALL_PRODUCTS } from "../src/catalog/products";
import { JAPANESE_POPULATION_2024 } from "../src/data/datasets/japanese-population";

const PACK_IDS = ["P-01", "P-02", "P-03", "P-04", "P-05", "P-06", "P-07", "P-08", "P-09", "P-10", "P-11", "P-12", "P-14"];
const registry = METRICS_REGISTRY as unknown as Record<string, Record<string, any>>;

// テスト側の独立した分類: 実際に取得している出典 (補完出典を含む) が e-Stat の統計表か。
function effectiveSource(key: string, year: string): Record<string, any> {
  const cfg = registry[key];
  const sup = (cfg.supplementalSources ?? []).find((s: { years: number[] }) => s.years.includes(Number(year)));
  return sup ? sup.source : cfg.source;
}
const packs = new Map(PACK_IDS.map((id) => [id, loadPackSnapshotDatasets(id)!.datasets]));
const p12 = packs.get("P-12")!;
const byKey = (key: string): Dataset => {
  const d = p12.find((x) => x.rankingKey === key);
  if (!d) throw new Error(`P-12 に ${key} が無い`);
  return d;
};

describe("不具合1: 出典の種類に応じた注意事項と出典表示", () => {
  it("e-Stat 以外の提供元の指標は、実際の出典を注意事項に書き、e-Stat の数値とは書かない", () => {
    const cases: Array<[string, string]> = [
      ["fishing-port-count-ksj", "水産庁"],
      ["ambulance-hospital-arrival-time", "消防庁"],
      ["roadside-station-count", "国土交通省「道の駅」"],
      ["lake-count", "国土数値情報"],
      ["avg-salary-all-prefecture", "地方公務員給与実態調査"],
      ["future-population", "日本の地域別将来推計人口"],
    ];
    for (const [key, provider] of cases) {
      const d = byKey(key);
      expect(d.source.notes, key).toContain(provider);
      expect(d.source.notes, key).not.toContain("e-Stat");
      expect(d.source.statsDataId, key).not.toMatch(/^\d{10}$/);
    }
  });

  it("全パックの全指標で、定義上 e-Stat の統計表でない指標は e-Stat と書かず、e-Stat の指標は e-Stat と書く", () => {
    let nonEstat = 0;
    for (const [id, datasets] of packs) {
      for (const d of datasets) {
        expect(d.rankingKey, `${id} rankingKey`).toBeTruthy();
        const cfg = registry[d.rankingKey!];
        const eff = effectiveSource(d.rankingKey!, d.year);
        const calculated = eff.kind === "external" && eff.fetcherKey === "calculated";
        if (calculated) continue; // 算出指標は親指標の出典に従う (別テストで確認)
        const viaEstat = eff.kind === "estat" || eff.kind === "kakei-chousa";
        if (viaEstat) expect(d.source.notes, `${id}:${d.rankingKey}`).toContain("e-Stat");
        else {
          nonEstat += 1;
          // 年によって e-Stat の出典も持つ指標 (水害統計: 2014 年以前は e-Stat、2015 年以降は国交省の Excel) は、
          // 指標の注記がその切り替えを説明する。注記を除いた出典表示の部分で、この年の値を e-Stat と書いていないことを見る
          const mixed = (cfg.supplementalSources ?? []).some((s: { source: { kind: string } }) => s.source.kind === "estat");
          const attribution = mixed && cfg.note ? d.source.notes.replace(String(cfg.note), "") : d.source.notes;
          expect(attribution, `${id}:${d.rankingKey}`).not.toContain("e-Stat");
          const name = String(eff.config?.source?.name ?? eff.displayName ?? cfg.title); // 定義が持つ具体的な出典名
          expect(d.source.notes, `${id}:${d.rankingKey}`).toContain(name);
        }
      }
    }
    expect(nonEstat).toBeGreaterThan(30); // 非 e-Stat 指標を実際に検査している
  });

  it("算出指標は親指標の出典で書く", () => {
    const d = byKey("disposable-income-after-rent");
    const parents = [byKey("disposable-income-worker-households"), byKey("private-rent-consumption-expenditure")];
    for (const parent of parents) expect(d.source.surveyName).toContain(parent.source.surveyName);
  });

  it("LICENSE の出典表示はパックに含まれる出典の種類に従う", () => {
    const estat = byKey("total-population").source;
    const other = byKey("fishing-port-count-ksj").source;
    const onlyOther = renderLicenseText("personal", [other]);
    expect(onlyOther).not.toContain("政府統計の総合窓口");
    expect(onlyOther).toContain("水産庁");
    const onlyEstat = renderLicenseText("personal", [estat]);
    expect(onlyEstat).toContain("政府統計の総合窓口");
    const mixed = renderLicenseText("personal", [estat, other]);
    expect(mixed).toContain("政府統計の総合窓口");
    expect(mixed).toContain("水産庁");
    // 常に残る条項
    for (const text of [onlyOther, onlyEstat, mixed]) {
      expect(text).toContain("再販売 / 再配布");
      expect(text).toContain("著作権の譲渡ではありません");
    }
  });
});

describe("不具合2: 使い方スライドの記載とグラフの参照範囲", () => {
  async function slideTexts(path: string): Promise<{ texts: string[]; chartRefs: string[] }> {
    const zip = await JSZip.loadAsync(readFileSync(path));
    const texts: string[] = [];
    for (const name of Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))) {
      const xml = await zip.file(name)!.async("string");
      texts.push([...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join("\n"));
    }
    const chartRefs: string[] = [];
    for (const name of Object.keys(zip.files).filter((f) => /^ppt\/charts\/chart\d+\.xml$/.test(f))) {
      const xml = await zip.file(name)!.async("string");
      chartRefs.push(...[...xml.matchAll(/<c:f>([^<]*)<\/c:f>/g)].map((m) => m[1]));
    }
    return { texts, chartRefs };
  }
  function expectUsageMatchesCharts(info: { texts: string[]; chartRefs: string[] }): void {
    const usage = info.texts.find((t) => t.includes("使い方②"));
    expect(usage).toBeTruthy();
    // 実装: グラフは上位 10 件 (行 2〜11) だけを参照する
    const rows = info.chartRefs.filter((r) => /\$[AB]\$2:\$[AB]\$\d+$/.test(r));
    expect(rows.length).toBeGreaterThan(0);
    for (const ref of rows) expect(ref).toMatch(/\$2:\$[AB]\$11$/);
    // 記載: 47 県分の一括差し替えを約束しない。10 件であることを書く
    expect(usage).not.toMatch(/47\s*県(分)?を一括/);
    expect(usage).not.toContain("貼り付けると");
    expect(usage).toMatch(/10\s*(件|行)/);
  }

  it("データブック PowerPoint の使い方スライドは、10 件だけを参照するグラフの実装と一致する", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pf-pptx-"));
    try {
      const out = join(dir, "d.pptx");
      await buildDatabookPptx(packs.get("P-01")!.slice(0, 2), syntheticGeometry(), out, "t");
      expectUsageMatchesCharts(await slideTexts(out));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);

  it("単一指標 PowerPoint も同じ記載で、実装と一致する", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pf-pptx-"));
    try {
      const out = join(dir, "s.pptx");
      await buildProductPptx(JAPANESE_POPULATION_2024, syntheticGeometry(), out, "t");
      expectUsageMatchesCharts(await slideTexts(out));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
});

describe("不具合5: ランキング棒グラフは 1 位を一番上に描く", () => {
  // 横棒グラフ (barDir=bar) は既定で先頭の項目を一番下に描く。1 位から順に渡す実装では、
  // カテゴリ軸を maxMin に反転しないと 1 位が一番下に並ぶ (2026-10-28 に Office で実測)。
  async function barChartXmls(path: string): Promise<string[]> {
    const zip = await JSZip.loadAsync(readFileSync(path));
    const xmls: string[] = [];
    for (const name of Object.keys(zip.files).filter((f) => /^ppt\/charts\/chart\d+\.xml$/.test(f))) {
      const xml = await zip.file(name)!.async("string");
      if (xml.includes("<c:barChart>")) xmls.push(xml);
    }
    return xmls;
  }

  function expectTopRankedAtTop(xmls: string[]): void {
    expect(xmls.length).toBeGreaterThan(0);
    for (const xml of xmls) {
      expect(xml).toContain('<c:barDir val="bar"/>');
      // カテゴリ軸だけが反転している (値軸は反転しない)
      const catAx = xml.match(/<c:catAx>[\s\S]*?<\/c:catAx>/)![0];
      const valAx = xml.match(/<c:valAx>[\s\S]*?<\/c:valAx>/)![0];
      expect(catAx).toContain('<c:orientation val="maxMin"/>');
      expect(valAx).toContain('<c:orientation val="minMax"/>');
      // 反転すると値軸が上に移るため、一番下 (最後のカテゴリ側) に固定する
      expect(valAx).toContain('<c:crosses val="max"/>');
      // "low" は反転した側を指し、横軸の数字がグラフの上に出る (2026-12-22 に Windows の PowerPoint で実測)
      expect(valAx).not.toContain('<c:tickLblPos val="low"/>');
      expect(valAx).toContain('<c:tickLblPos val="nextTo"/>');
      // 横軸は 0 から。自動だと差の小さい指標で棒の長さの差が実際より大きく見える
      expect(valAx).toContain('<c:min val="0"/>');
    }
  }

  it("単一指標 PowerPoint の棒グラフはカテゴリ軸を反転し、1 位を一番上に描く", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pf-pptx-"));
    try {
      const out = join(dir, "s.pptx");
      await buildProductPptx(JAPANESE_POPULATION_2024, syntheticGeometry(), out, "t");
      expectTopRankedAtTop(await barChartXmls(out));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);

  it("データブック PowerPoint の棒グラフもカテゴリ軸を反転し、1 位を一番上に描く", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pf-pptx-"));
    try {
      const out = join(dir, "d.pptx");
      await buildDatabookPptx(packs.get("P-01")!.slice(0, 2), syntheticGeometry(), out, "t");
      expectTopRankedAtTop(await barChartXmls(out));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
});

describe("不具合6: PowerPoint の表・棒の値・見出しが Windows の実機で崩れない", () => {
  // 2026-12-22 の実機確認: 値の列 0.65 インチで 6 文字以上が折り返し、表が下端を超えた。
  // 棒の値は既定の "#,##0" で 0.4 が 0 と表示され、長い見出しは fit: "shrink" でも縮まず 2 行になった。
  it("棒の値は、値にある小数の桁まで表示する", () => {
    expect(barLabelFormat([270584874, 0])).toBe("#,##0");
    expect(barLabelFormat([0.548, 0.4, 1])).toBe("#,##0.000");
  });

  it("横軸は 0 から始め、負の値があるときだけ自動にする", () => {
    expect(barAxisMin([99.8, 98.1, 0])).toBe(0);
    expect(barAxisMin([3.2, -0.1])).toBeUndefined();
  });

  it("見出しは、短ければ 24pt のまま、長ければ 1 行の幅に収まる大きさになる", () => {
    expect(titleFontSize("一覧：航空貨物輸送量（47 都道府県）")).toBe(24);
    const long = "あ".repeat(60);
    expect(titleFontSize(long) * 60).toBeLessThanOrEqual(12.1 * 72);
    expect(titleFontSize(long)).toBeGreaterThanOrEqual(12);
  });

  it("書き出した PowerPoint に、列幅・値の書式・見出しの大きさが入る", async () => {
    // 値の列は余白 0.2 インチを引いて、収録値で最長の 12 文字 (10pt) が入る幅
    for (const w of TABLE_COL_W.filter((_, i) => i % 2 === 1)) expect((w - 0.2) * 72).toBeGreaterThan(12 * 10 * 0.68);
    expect(TABLE_COL_W.reduce((a, b) => a + b, 0)).toBeCloseTo(12.3);
    const base = packs.get("P-01")![0];
    const ds = { ...base, indicator: "あ".repeat(50), values: base.values.map((v, i) => ({ ...v, value: 0.5 - i / 1000 })) };
    const dir = mkdtempSync(join(tmpdir(), "pf-pptx-"));
    try {
      const out = join(dir, "d.pptx");
      await buildDatabookPptx([ds], syntheticGeometry(), out, "t");
      const zip = await JSZip.loadAsync(readFileSync(out));
      const chart = Object.keys(zip.files).find((f) => /^ppt\/charts\/chart\d+\.xml$/.test(f))!;
      expect(await zip.file(chart)!.async("string")).toContain('formatCode="#,##0.000"');
      const table = await zip.file("ppt/slides/slide5.xml")!.async("string");
      expect([...table.matchAll(/<a:gridCol w="(\d+)"/g)].map((m) => Number(m[1]) / 914400)).toEqual([...TABLE_COL_W]);
      expect(table).toContain(`sz="${titleFontSize(`一覧：${ds.indicator}（47 都道府県）`) * 100}" b="1"`);
      expect(table).not.toContain('sz="2400"');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
});

describe("不具合3: SOURCES の statsDataId は指標定義の取得元と一致する", () => {
  it("補完出典で取得した年は補完側の statsDataId・調査名を書く (総人口 2025 は国勢調査 0004065881)", () => {
    const d = packs.get("P-01")!.find((x) => x.rankingKey === "total-population") ?? byKey("total-population");
    expect(d.year).toBe("2025");
    expect(d.source.statsDataId).toBe("0004065881");
    expect(d.source.surveyName).toBe("国勢調査");
  });

  it("全パックの全指標で statsDataId が指標定義 (補完出典を含む) の取得元と一致する", () => {
    let checked = 0;
    let supplemental = 0;
    for (const [id, datasets] of packs) {
      for (const d of datasets) {
        const eff = effectiveSource(d.rankingKey!, d.year);
        if (eff.kind === "external" && eff.fetcherKey === "calculated") continue;
        const expected = String(eff.statsDataId ?? eff.filter?.statsDataId ?? eff.config?.statsDataId ?? "-");
        expect(d.source.statsDataId, `${id}:${d.rankingKey}(${d.year})`).toBe(expected);
        checked += 1;
        if (eff !== registry[d.rankingKey!].source) supplemental += 1;
      }
    }
    expect(checked).toBeGreaterThan(1000);
    expect(supplemental).toBeGreaterThan(0); // 補完出典の年を実際に検査している
  });
});

describe("不具合4: 47 県すべて同値の列は 1 つにまとめる", () => {
  const sig = (d: Dataset): string => JSON.stringify(d.values.map((v) => [v.value, v.missing ?? null]));

  it("どのパックにも、値が完全に同じ列が 2 つ以上存在しない", () => {
    for (const [id, datasets] of packs) {
      const seen = new Map<string, string>();
      for (const d of datasets) {
        const s = sig(d);
        expect(seen.has(s), `${id}: ${d.rankingKey} は ${seen.get(s)} と全県同値`).toBe(false);
        seen.set(s, d.rankingKey!);
      }
    }
  });

  it("P-12 の retail-store-count-alt は retail-store-count に統合され、統合した旨を SOURCES に残す", () => {
    expect(p12.some((d) => d.rankingKey === "retail-store-count-alt")).toBe(false);
    const kept = byKey("retail-store-count");
    expect(kept.source.notes).toContain("統合");
    expect(kept.mergedRankingKeys).toEqual(["retail-store-count-alt"]);
  });

  it("同値の統合と権利要確認の除外を経た P-12 の指標数は 2499", () => {
    // 2026-11-15: 公開された 6 指標 (快晴日数・雪日数・竹材生産量・工業団地内立地率・工場立地敷地面積・水害道路被害額) が加わった (オーナー了承)
    // 2026-12-15: 水害統計の 2015〜2023 年の取り込みで 47 県がそろう年 (2023) ができ、3 指標 (水害死傷者数（計）・水害橋梁被害額・水害死者数) が加わった (2496 → 2499)
    expect(p12.length).toBe(2499);
  });

  it("実際に書き出した data.csv の指標列・SOURCES 行・PowerPoint 指標数が同じ数で揃い、重複列が無い", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pf-build-"));
    try {
      const product = ALL_PRODUCTS.find((p) => p.id === "P-12")!;
      const keep = ["retail-store-count", "retail-store-count-alt", "total-population", "fishing-port-count-ksj"];
      // 重複を含むパック全体ではなく、loader の結果から小さな databook を組む (統合済みなので alt は入らない)
      const datasets = p12.filter((d) => keep.includes(d.rankingKey!));
      expect(datasets.map((d) => d.rankingKey).sort()).toEqual(["fishing-port-count-ksj", "retail-store-count", "total-population"]);
      const res = await buildDatabook(product, { title: product.name, datasets }, { outRoot: dir, version: "t1", geo: syntheticGeometry() });
      const csvHeader = readFileSync(join(res.outDir, "data.csv"), "utf8").split("\r\n")[0].split(",");
      const sources = readFileSync(join(res.outDir, "SOURCES.csv"), "utf8").trim().split("\r\n");
      expect(csvHeader.length - 3).toBe(datasets.length);
      expect(sources.length - 1).toBe(datasets.length);
      const license = readFileSync(join(res.outDir, "LICENSE-ja.txt"), "utf8");
      expect(license).toContain("水産庁");
      const zip = await JSZip.loadAsync(readFileSync(join(res.outDir, "product.pptx")));
      const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).length;
      expect(slides).toBe(6 + datasets.length * 3);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 120000);
});
