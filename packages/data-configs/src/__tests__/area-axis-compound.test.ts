import { NATIONAL_AREA_CODE, to2DigitPrefCode } from "@stats47/area";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  parseCompoundName,
  PREFECTURES,
  resolveCompoundAreaAxis,
  type AreaAxisMember,
  type CompoundNameSpec,
} from "../area-axis";
import { withSnapshotReader } from "../../scripts/lib/estat-table-reader.js";
import { applyCompoundAreaAxis } from "../ingest/area-axis-fetch";
import { fetchEstatData, type EstatValue } from "../ingest/estat-fetch";
import { shapeForCity, shapeForPrefecture } from "../ingest/shape";
import { buildRecipe } from "../recipe";
import type { CompoundNameAreaAxis, EstatSource, MetricConfig } from "../types";

/**
 * 経済構造実態調査 (製造業事業所調査) 地域編 0004069480 の cat02。
 * 名称は「時間_年_地域コード_地域名_産業コード_産業名」で、コード (14 桁) は意味の無い通し番号。
 * 名称は 2026-12-18 に getMetaInfo で取った実物から抜粋した。
 */
const AXIS: CompoundNameAreaAxis = {
  axis: "cat02",
  scheme: "compound-name",
  separator: "_",
  fields: ["time", "year", "area", "areaName", "class", "className"],
  classCode: "00",
};
const SPEC: CompoundNameSpec = AXIS;

const name = (area: string, areaName: string, cls = "00", clsName = "製造業計") =>
  `2023000000_2023_${area}_${areaName}_${cls}_${clsName}`;

let seq = 10;
const member = (memberName: string): AreaAxisMember => ({ code: `2024040800${String(seq++).padStart(4, "0")}`, name: memberName });

const NATIONAL = member(name("00", "全国計"));
const PREFS = PREFECTURES.map((p) => member(name(to2DigitPrefCode(p.code), p.name)));
const HOKKAIDO_FOOD = member(name("01", "北海道", "09", "食料品製造業"));
const TOYOTA = member(name("23211", "豊田市"));
const TOYOTA_FOOD = member(name("23211", "豊田市", "09", "食料品製造業"));
const KAWASAKI = member(name("14130", "川崎市"));
const KAWASAKI_WARD = member(name("14131", "川崎市川崎区"));
const TOKYO_WARDS = member(name("13100", "東京特別区"));
const CHIYODA = member(name("13101", "千代田区"));
/** 秘匿 (X) の市町村 */
const SECRET = member(name("01303", "当別町"));
/** メタにはあるが値の行が無い市町村 */
const NO_ROW = member(name("01202", "函館市"));

const MEMBERS: AreaAxisMember[] = [
  NATIONAL, ...PREFS, HOKKAIDO_FOOD, TOYOTA, TOYOTA_FOOD, KAWASAKI, KAWASAKI_WARD, TOKYO_WARDS, CHIYODA, SECRET, NO_ROW,
];
const CITY_CODES = new Set(["23211", "14130", "14131", "13100", "13101", "01303", "01202"]);

describe("parseCompoundName", () => {
  it("実物の名称を時間・地域コード・分類に分ける", () => {
    expect(parseCompoundName("2023000000_2023_23211_豊田市_00_製造業計", SPEC)).toEqual({
      time: "2023000000",
      areaCode: "23211",
      areaName: "豊田市",
      classCode: "00",
    });
    expect(parseCompoundName("2023000000_2023_00_全国計_00_製造業計", SPEC).areaCode).toBe("00");
  });

  it.each([
    ["区切りが多い (分類名に区切り文字)", "2023000000_2023_23211_豊田市_09_食料品_製造業"],
    ["区切りが少ない", "2023000000_23211_豊田市_00_製造業計"],
    ["時間が 10 桁でない", "2023_2023_23211_豊田市_00_製造業計"],
    ["年と時間が食い違う", "2023000000_2024_23211_豊田市_00_製造業計"],
    ["地域コードが 3 桁", "2023000000_2023_232_豊田市_00_製造業計"],
  ])("想定外の形は捨てずに throw する: %s", (_label, bad) => {
    expect(() => parseCompoundName(bad, SPEC)).toThrow(/compound-name/);
  });

  // 地域と項目だけを連結した表 (農林業センサスなど) は名称に時間が無く、表の調査年を使う
  it("時間の無い名称は表の調査年を当て、調査年が決まらなければ throw する", () => {
    const spec: CompoundNameSpec = { ...SPEC, fields: ["area", "areaName", "class", "className"] };
    expect(parseCompoundName("23211_豊田市_00_製造業計", spec)).toMatchObject({ areaCode: "23211", classCode: "00" });
    const members = PREFECTURES.map((p) => member(`${to2DigitPrefCode(p.code)}_${p.name}_00_製造業計`));
    const { byCode, missingPrefectures } = resolveCompoundAreaAxis(members, spec, CITY_CODES, "2015");
    expect(missingPrefectures).toEqual([]);
    expect(byCode.get(members[0].code)).toEqual({ area: "01000", time: "2015000000" });
    expect(() => resolveCompoundAreaAxis(members, spec, CITY_CODES)).toThrow(/調査年/);
  });

  it("time・area・class が揃わない宣言は throw する", () => {
    expect(() => parseCompoundName(name("01", "北海道"), { ...SPEC, fields: ["year", "year", "area", "areaName", "class", "className"] })).toThrow(/fields/);
    expect(() => parseCompoundName(name("01", "北海道"), { ...SPEC, fields: ["time", "year", "areaName", "areaName", "class", "className"] })).toThrow(/fields/);
  });
});

describe("resolveCompoundAreaAxis", () => {
  const mapping = resolveCompoundAreaAxis(MEMBERS, SPEC, CITY_CODES);

  it("全国は落とし、県は NN000、市区町村は 5 桁のまま写す", () => {
    expect(mapping.byCode.has(NATIONAL.code)).toBe(false);
    expect(mapping.byCode.get(PREFS[0].code)).toEqual({ area: "01000", time: "2023000000" });
    expect(mapping.byCode.get(PREFS[46].code)).toEqual({ area: "47000", time: "2023000000" });
    expect(mapping.byCode.get(TOYOTA.code)).toEqual({ area: "23211", time: "2023000000" });
    expect(mapping.missingPrefectures).toEqual([]);
  });

  it("classCode 以外の分類 (産業 09) は落とす", () => {
    expect(mapping.byCode.has(HOKKAIDO_FOOD.code)).toBe(false);
    expect(mapping.byCode.has(TOYOTA_FOOD.code)).toBe(false);
  });

  it("政令市と区、東京の特別区部と 23 区は、市区町村マスタどおり両方残す", () => {
    expect(mapping.byCode.get(KAWASAKI.code)?.area).toBe("14130");
    expect(mapping.byCode.get(KAWASAKI_WARD.code)?.area).toBe("14131");
    expect(mapping.byCode.get(TOKYO_WARDS.code)?.area).toBe("13100");
    expect(mapping.byCode.get(CHIYODA.code)?.area).toBe("13101");
    expect(mapping.cityCount).toBe(7);
  });

  it("マスタに無い市区町村コードは、他の分類の行でも throw する", () => {
    expect(() => resolveCompoundAreaAxis([...MEMBERS, member(name("99999", "架空市", "09", "食料品製造業"))], SPEC, CITY_CODES)).toThrow(/市区町村マスタに無い/);
  });

  it("1 件でも想定外の名称があれば throw する", () => {
    expect(() => resolveCompoundAreaAxis([...MEMBERS, member("2023000000_2023_豊田市_00_製造業計")], SPEC, CITY_CODES)).toThrow(/区切り/);
  });

  it("県コードと県名が食い違えば throw する (県の取り違えを 47 行そろったまま通さない)", () => {
    const swapped = [member(name("01", "青森県")), ...PREFS.slice(1)];
    expect(() => resolveCompoundAreaAxis(swapped, SPEC, CITY_CODES)).toThrow(/一致しない/);
    expect(() => resolveCompoundAreaAxis([member(name("48", "架空県"))], SPEC, CITY_CODES)).toThrow(/01〜47/);
  });

  it("同じ地域・時間に分類 00 の行が 2 つあれば throw する", () => {
    expect(() => resolveCompoundAreaAxis([...MEMBERS, member(name("23211", "豊田市"))], SPEC, CITY_CODES)).toThrow(/2 つある/);
  });

  it("県の行が欠ければ missingPrefectures に出す", () => {
    expect(resolveCompoundAreaAxis(PREFS.slice(1), SPEC, CITY_CODES).missingPrefectures).toEqual(["北海道"]);
  });

  it("県の後ろに 61 から並ぶ政令市の行は使わない (0004068336)", () => {
    const r = resolveCompoundAreaAxis([...PREFS, member(name("61", "札幌市"))], SPEC, CITY_CODES);
    expect(r.byCode.size).toBe(47);
    expect(r.missingPrefectures).toEqual([]);
  });

  it("yearOffset は名称の年に足す (事業所数は実績年の翌年 6 月の値)", () => {
    const r = resolveCompoundAreaAxis(PREFS, { ...SPEC, yearOffset: 1 }, CITY_CODES);
    expect(r.byCode.get(PREFS[0].code)).toEqual({ area: "01000", time: "2024000000" });
  });

  it("その分類の事業所が無い県は、写像の誤りにせず値なしにする", () => {
    const r = resolveCompoundAreaAxis([...PREFS, HOKKAIDO_FOOD], { ...SPEC, classCode: "09" }, CITY_CODES);
    expect([...r.byCode.values()].map((v) => v.area)).toEqual(["01000"]);
    expect(r.missingPrefectures).toEqual([]);
  });
});

/** 製造品出荷額等 (070) と粗付加価値額 (080) の値。豊田市・川崎市は 2026-12-18 の実測値 */
const VALUES: Record<string, Record<string, string>> = {
  "000004080070": { [TOYOTA.code]: "2052538641", [KAWASAKI.code]: "431899637", [SECRET.code]: "X", [TOYOTA_FOOD.code]: "123" },
  "000004080080": { [TOYOTA.code]: "530219735", [KAWASAKI.code]: "86886967", [SECRET.code]: "X", [TOYOTA_FOOD.code]: "45" },
};
const valuesFor = (cat01: string): EstatValue[] => [
  // 県はどちらも 1000 / 250 (率は 25%)
  ...[NATIONAL, ...PREFS].map((m) => ({ "@cat01": cat01, "@cat02": m.code, "@unit": "", $: cat01.endsWith("70") ? "1000" : "250" }) as unknown as EstatValue),
  ...Object.entries(VALUES[cat01]).map(([code, $]) => ({ "@cat01": cat01, "@cat02": code, "@unit": "", $ }) as unknown as EstatValue),
];

const metaResponse = {
  GET_META_INFO: {
    RESULT: { STATUS: 0 },
    METADATA_INF: {
      // SURVEY_DATE は調査年 (2024)。年は名称の時間 (2023) から採ることを確かめる
      TABLE_INF: { "@id": "0004069480", SURVEY_DATE: "202401-202412", UPDATED_DATE: "2026-12-09" },
      CLASS_INF: {
        CLASS_OBJ: [
          { "@id": "cat01", CLASS: [{ "@code": "000004080070", "@name": "製造品出荷額等【万円】" }, { "@code": "000004080080", "@name": "粗付加価値額【万円】" }] },
          { "@id": "cat02", CLASS: MEMBERS.map((m) => ({ "@code": m.code, "@name": m.name })) },
        ],
      },
    },
  },
};

function stubEstat() {
  const calls: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    const url = new URL(String(input));
    calls.push(url.pathname);
    if (url.pathname.endsWith("getMetaInfo")) return new Response(JSON.stringify(metaResponse));
    if (!url.pathname.endsWith("getStatsData")) throw new Error(`unexpected ${url}`);
    expect(url.searchParams.get("cdCat02")).toBeNull();
    const cat01 = url.searchParams.get("cdCat01") ?? "";
    const values = valuesFor(cat01);
    return new Response(JSON.stringify({
      GET_STATS_DATA: {
        RESULT: { STATUS: 0 },
        STATISTICAL_DATA: {
          TABLE_INF: { "@id": "0004069480", SURVEY_DATE: "202401-202412" },
          RESULT_INF: { TOTAL_NUMBER: values.length, TO_NUMBER: values.length },
          DATA_INF: { VALUE: values },
        },
      },
    }));
  }));
  return calls;
}

const BASE: EstatSource = { kind: "estat", statsDataId: "0004069480", areaAxis: AXIS };
const GVA: EstatSource = { ...BASE, cdCat01: "000004080080", valueScale: 0.01 };
const RATIO: EstatSource = { ...BASE, axisRatio: { axis: "cat01", numeratorCodes: ["000004080080"], denominatorCodes: ["000004080070"] } };
const config = (key: string, source: EstatSource, unit: string): MetricConfig =>
  ({ key, title: key, unit, category: "miningindustry", source, citySource: source, entities: ["prefecture", "city"], years: { from: 2023, to: 2023 }, yearFormat: "calendar" }) as unknown as MetricConfig;
const noSnapshot = <T>(work: () => T) => withSnapshotReader(async () => null, work);

describe("compound-name の取り込み (指標の定義 → 取得 → 県と市の行)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("粗付加価値額: 県 47 行と市区町村の行を作り、秘匿は 0 にせず欠測、行の無い市町村は行を作らない", async () => {
    stubEstat();
    const fetched = await noSnapshot(() => fetchEstatData("test", GVA));
    expect(fetched.values.every((v) => v["@time"] === "2023000000")).toBe(true);
    expect(fetched.values.some((v) => v["@area"] === NATIONAL_AREA_CODE)).toBe(false);

    const cfg = config("manufacturing-gross-value-added", GVA, "百万円");
    const pref = shapeForPrefecture(cfg, fetched.values);
    expect(pref.rows).toHaveLength(47);
    expect(pref.rows[0]).toMatchObject({ areaCode: "01000", yearCode: "2023", value: 2.5 });

    const city = shapeForCity(cfg, fetched.values, GVA);
    const byArea = new Map(city.rows.map((r) => [r.areaCode, r]));
    expect(byArea.get("23211")?.value).toBe(5302197.35);
    expect(byArea.get("14130")?.value).toBe(868869.67);
    expect(byArea.get("01303")).toMatchObject({ value: null, rank: null });
    expect(byArea.has("01202")).toBe(false);
    expect([...byArea.keys()].sort()).toEqual(["01303", "14130", "23211"]);
  });

  it("付加価値率: 同じ表・同じ年の粗付加価値額 ÷ 製造品出荷額等。秘匿の市町村は欠測", async () => {
    stubEstat();
    const fetched = await noSnapshot(() => fetchEstatData("test", RATIO));
    const byArea = new Map(fetched.values.map((v) => [v["@area"], v.$]));
    expect(byArea.get("23211")).toBe("25.8");
    expect(byArea.get("14130")).toBe("20.1");
    expect(byArea.get("13000")).toBe("25");
    expect(byArea.get("01303")).toBe("-");
    expect(byArea.has("01202")).toBe(false);
  });

  it("メタの分類一覧に無いコードが値に来たら throw する", () => {
    const fetched = { values: [{ "@cat02": "unknown", "@area": "", "@time": "", $: "1" }] as EstatValue[], raw: { totalNumber: 1, toNumber: 1 }, sources: [] };
    expect(() => applyCompoundAreaAxis("0004069480", AXIS, MEMBERS, fetched, CITY_CODES)).toThrow(/分類一覧に無い/);
  });

  it("分類 00 に県が欠ける表は throw する", () => {
    const fetched = { values: [] as EstatValue[], raw: { totalNumber: 0, toNumber: 0 }, sources: [] };
    expect(() => applyCompoundAreaAxis("0004069480", AXIS, MEMBERS.filter((m) => m !== PREFS[12]), fetched, CITY_CODES)).toThrow(/東京都/);
  });
});

describe("recipe", () => {
  it("compound-name の宣言をレシピに載せ、宣言を変えると configHash が動く", () => {
    const recipe = buildRecipe(config("x", GVA, "百万円"));
    expect(recipe.ops?.areaAxis).toEqual({ ...AXIS, fields: [...AXIS.fields] });
    const other = buildRecipe(config("x", { ...GVA, areaAxis: { ...AXIS, classCode: "09" } }, "百万円"));
    expect(other.configHash).not.toBe(recipe.configHash);
  });
});
