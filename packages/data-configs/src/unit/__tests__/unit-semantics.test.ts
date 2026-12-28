/**
 * 単位セマンティクス正典の対照テスト。
 *
 * ★このモジュールの価値は「解釈できないときに黙って 1 倍にしない」ことにある。
 * 換算できる組と**できない組**を同じ強さで固定する。1 倍フォールバックが入ると
 * 桁違いの値が「一致」と判定され、監査が全 PASS になって意味を失う
 * (2026-08-12 に書籍監査・ブログ factual-check の両方で実際に起きた)。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";
import {
  KNOWN_UNIT_SAMPLES,
  conversionFactor,
  isScalePrefixPartOfUnit,
  parseUnit,
  sameDimension,
  scalePrefixMultiplier,
  unitScaleMultiplier,
} from "../unit-semantics";

describe("原典の単位1個の表記", () => {
  it('既知の1gをgと同じ倍率で扱い、kgとの桁を保持する', () => {
    expect(conversionFactor('1g', 'g')).toBe(1);
    expect(conversionFactor('1kg', 'g')).toBe(1000);
    expect(parseUnit('1g')).toMatchObject({ normalized: '1g', dimension: 'mass', baseUnit: 'g' });
  });
  it.each(['10g', '100g', '1.0g', '11g', '1unknown'])('未対応表記%sを倍率1へ補完しない', raw => {
    expect(conversionFactor(raw, 'g')).toBeNull();
  });
});

describe("parseUnit — 金額族", () => {
  it("スケール接頭辞を指数にする", () => {
    expect(parseUnit("円")).toMatchObject({ dimension: "currency", scaleExponent: 0 });
    expect(parseUnit("千円")).toMatchObject({ dimension: "currency", scaleExponent: 3 });
    expect(parseUnit("万円")).toMatchObject({ dimension: "currency", scaleExponent: 4 });
    expect(parseUnit("十万円")).toMatchObject({ dimension: "currency", scaleExponent: 5 });
    expect(parseUnit("百万円")).toMatchObject({ dimension: "currency", scaleExponent: 6 });
    expect(parseUnit("億円")).toMatchObject({ dimension: "currency", scaleExponent: 8 });
    expect(parseUnit("兆円")).toMatchObject({ dimension: "currency", scaleExponent: 12 });
  });

  it("e-Stat の「100万円」は百万円と同じ大きさで読む (万円 = 10^4 にも、解釈不能にもならない)", () => {
    expect(parseUnit("100万円")).toMatchObject({ dimension: "currency", scaleExponent: 6 });
  });

  it("長い接頭辞を先に見る (百万円 が 万円 にならない)", () => {
    expect(parseUnit("百万円").scaleExponent).toBe(6);
    expect(parseUnit("十万円").scaleExponent).toBe(5);
  });
});

describe("parseUnit — その他の次元", () => {
  it("人・世帯・件などの個数系", () => {
    expect(parseUnit("人").dimension).toBe("people");
    expect(parseUnit("千人")).toMatchObject({ dimension: "people", scaleExponent: 3 });
    expect(parseUnit("10人")).toMatchObject({ dimension: "people", scaleExponent: 1 });
    expect(parseUnit("１０人")).toMatchObject({ dimension: "people", scaleExponent: 1 });
    expect(parseUnit("100人").dimension).toBeNull();
    expect(parseUnit("世帯").dimension).toBe("household");
    expect(parseUnit("件").dimension).toBe("count");
    expect(parseUnit("企業等").dimension).toBe("count");
  });

  it("割合は次元を分ける (‰ と ％ を換算しない)", () => {
    expect(parseUnit("％").dimension).toBe("percent");
    expect(parseUnit("%").dimension).toBe("percent");
    expect(parseUnit("‰").dimension).toBe("permille");
  });

  it("全半角ゆれを畳む", () => {
    expect(parseUnit("ｈａ").dimension).toBe("area");
    expect(parseUnit("ｋｇ").dimension).toBe("mass");
  });

  it("指数・全国=100 は無次元", () => {
    expect(parseUnit("指数").dimension).toBe("index");
    expect(parseUnit("（全国=100）").dimension).toBe("index");
  });

  it("★解釈できない単位は dimension: null (1 倍にしない)", () => {
    expect(parseUnit("学級･講座").dimension).toBeNull();
    expect(parseUnit("").dimension).toBeNull();
    expect(parseUnit(null).dimension).toBeNull();
    expect(parseUnit(undefined).dimension).toBeNull();
  });
});

describe("parseUnit — 分母つき単位", () => {
  it("分母つきを識別する", () => {
    expect(parseUnit("人（人口10万対）")).toMatchObject({ dimension: "people", hasDenominator: true });
    expect(parseUnit("人口千対").hasDenominator).toBe(true);
    expect(parseUnit("人口10万対").hasDenominator).toBe(true);
  });

  it("素の単位は分母つきではない", () => {
    expect(parseUnit("人").hasDenominator).toBe(false);
  });
});

describe("conversionFactor — 換算", () => {
  it("★千円で持つ値を円で表す倍率 (今回の事故の本体)", () => {
    expect(conversionFactor("千円", "円")).toBe(1000);
    expect(conversionFactor("円", "千円")).toBe(0.001);
  });

  it("金額族の他の組", () => {
    expect(conversionFactor("百万円", "円")).toBe(1_000_000);
    expect(conversionFactor("億円", "万円")).toBe(10_000);
    expect(conversionFactor("兆円", "億円")).toBe(10_000);
  });

  it("同一単位は 1", () => {
    expect(conversionFactor("円", "円")).toBe(1);
    expect(conversionFactor("人", "人")).toBe(1);
  });

  it("人のスケールも換算する", () => {
    expect(conversionFactor("万人", "人")).toBe(10_000);
  });

  it("★次元が違えば null (人 と 円 を換算しない)", () => {
    expect(conversionFactor("人", "円")).toBeNull();
    expect(conversionFactor("％", "円")).toBeNull();
    expect(conversionFactor("kg", "km")).toBeNull();
  });

  it("★‰ と ％ は換算しない (10 倍違うが混同事故を避け別次元)", () => {
    expect(conversionFactor("‰", "％")).toBeNull();
  });

  it("★分母の有無が違えば null (人 と 人口10万対の人)", () => {
    expect(conversionFactor("人（人口10万対）", "人")).toBeNull();
    expect(conversionFactor("人", "人口千対")).toBeNull();
  });

  it("★解釈できない単位は null (黙って 1 倍にしない)", () => {
    expect(conversionFactor("学級･講座", "円")).toBeNull();
    expect(conversionFactor("円", "謎の単位")).toBeNull();
    expect(conversionFactor(null, "円")).toBeNull();
    expect(conversionFactor("", "")).toBeNull();
  });

  it("指数同士は 1、指数と他は null", () => {
    expect(conversionFactor("指数", "指数")).toBe(1);
    expect(conversionFactor("指数", "円")).toBeNull();
  });
});

describe("sameDimension", () => {
  it("換算できる組だけ true", () => {
    expect(sameDimension("千円", "円")).toBe(true);
    expect(sameDimension("人", "円")).toBe(false);
    expect(sameDimension("謎", "円")).toBe(false);
  });
});

describe("語彙カバレッジ", () => {
  it("実測した主要語彙をすべて解釈できる", () => {
    const unresolved = KNOWN_UNIT_SAMPLES.filter((u) => parseUnit(u).dimension === null);
    expect(unresolved).toEqual([]);
  });

  it("公表表の計数単位は対象を保ち、異なる対象同士を換算しない", () => {
    const units = ["区域", "契約", "業者", "住宅", "団", "署", "組織", "経営体", "羽", "通", "市町村", "例", "両", "軒", "手続", "駅", "地点", "橋", "工場", "事業体", "丁", "者", "基", "束"];
    for (const unit of units) {
      expect(parseUnit(unit).baseUnit).toBe(unit);
      expect(conversionFactor(`千${unit}`, unit)).toBe(1000);
      expect(conversionFactor(unit, "件")).toBeNull();
    }
    expect(conversionFactor("橋", "基")).toBeNull();
    expect(conversionFactor("住宅", "戸")).toBeNull();
    // 体力合計点と食品検査の検体点数で意味が違うため、点は推測で加えない。
    expect(parseUnit("点").dimension).toBeNull();
  });

  it("設備容量 kW と発電量 kWh を分け、SI 接頭辞の大小文字を保つ", () => {
    expect(parseUnit("kW")).toMatchObject({ dimension: "power", baseUnit: "W", scaleExponent: 3 });
    expect(conversionFactor("kW", "MW")).toBe(0.001);
    expect(conversionFactor("kW", "W")).toBe(1000);
    expect(conversionFactor("kW", "kWh")).toBeNull();
    expect(conversionFactor("mW", "MW")).toBeNull();
  });

  it("CO₂ 排出量の質量を保持し、一般の質量や炭素換算量とは換算しない", () => {
    expect(parseUnit("千t-CO₂")).toMatchObject({ dimension: "co2-mass", baseUnit: "g-CO2", scaleExponent: 9 });
    expect(conversionFactor("千t-CO₂", "t-CO2")).toBe(1000);
    expect(conversionFactor("千t-CO₂", "千t")).toBeNull();
    expect(conversionFactor("千t-CO₂", "千t-C")).toBeNull();
    expect(conversionFactor("千t-CO₂", "千t-CO2eq")).toBeNull();
  });
});

describe("語彙 — 熱量 (ジュール) と総トン数 (UNIT-VOCAB-LARGE-UNPARSED-01)", () => {
  it("TJ・GJ・MJ を熱量として読み、ジュールの中だけで換算する", () => {
    expect(parseUnit("TJ")).toMatchObject({ dimension: "energy", baseUnit: "J", scaleExponent: 12 });
    expect(parseUnit("GJ")).toMatchObject({ dimension: "energy", baseUnit: "J", scaleExponent: 9 });
    // 都市ガス販売量 (city-gas-sales-volume) の単位。全角のまま入っている。
    expect(parseUnit("万ＭＪ")).toMatchObject({ dimension: "energy", baseUnit: "J", scaleExponent: 10 });
    expect(conversionFactor("TJ", "GJ")).toBe(1000);
    expect(conversionFactor("万MJ", "TJ")).toBe(0.01);
  });

  it("★ジュールとワット時は 3,600 倍の関係で 10 の累乗にならないので換算しない", () => {
    expect(conversionFactor("TJ", "MWh")).toBeNull();
    expect(conversionFactor("kWh", "MJ")).toBeNull();
  });

  it("★SI 接頭辞の大小文字を畳まない (mJ をメガジュールと読まない)", () => {
    expect(parseUnit("mJ").dimension).toBeNull();
    expect(parseUnit("tj").dimension).toBeNull();
  });

  it("★総トンは船の容積の単位で、重さのトンと換算しない", () => {
    expect(parseUnit("総トン")).toMatchObject({ dimension: "gross-tonnage", baseUnit: "総トン", scaleExponent: 0 });
    expect(conversionFactor("万総トン", "総トン")).toBe(10_000);
    expect(conversionFactor("総トン", "トン")).toBeNull();
    expect(conversionFactor("総トン", "t")).toBeNull();
  });
});

describe("「量/量」の形 — 日あたりと m² あたり (UNIT-VOCAB-LARGE-UNPARSED-01)", () => {
  it("分子の次元を読み、分母つきとして扱う", () => {
    expect(parseUnit("人/日")).toMatchObject({ dimension: "people", hasDenominator: true, denominator: { population: "日", quantity: 1 } });
    expect(parseUnit("ｍ3／日")).toMatchObject({ dimension: "volume", hasDenominator: true });
    expect(parseUnit("円/㎡")).toMatchObject({ dimension: "currency", hasDenominator: true, denominator: { population: "m2", quantity: 1 } });
    expect(conversionFactor("m3/日", "万m3/日")).toBeCloseTo(1e-4, 12);
  });

  it("★素の単位や別の分母とは換算しない", () => {
    expect(conversionFactor("人/日", "人")).toBeNull();
    expect(conversionFactor("円/m2", "円/日")).toBeNull();
  });

  it("★BMI の kg/m2 は先に表で読み、ほかの分母は読まない", () => {
    expect(parseUnit("kg/m2").dimension).toBe("body-mass-index");
    expect(parseUnit("台/12h").dimension).toBeNull();
    expect(parseUnit("歩/日").dimension).toBeNull();
    expect(parseUnit("人/100km2").dimension).toBeNull();
  });
});

describe("scalePrefixMultiplier — 本文表記の接頭辞", () => {
  it("接頭辞 1 語を倍率にする", () => {
    expect(scalePrefixMultiplier("千")).toBe(1000);
    expect(scalePrefixMultiplier("万")).toBe(10_000);
    expect(scalePrefixMultiplier("億")).toBe(1e8);
    expect(scalePrefixMultiplier("兆")).toBe(1e12);
    expect(scalePrefixMultiplier("百万")).toBe(1e6);
  });

  it("接頭辞でなければ null", () => {
    expect(scalePrefixMultiplier("円")).toBeNull();
    expect(scalePrefixMultiplier("")).toBeNull();
    expect(scalePrefixMultiplier(null)).toBeNull();
  });
});

describe("isScalePrefixPartOfUnit — 桁ずれ事故の判定", () => {
  it("★unit=千円 の「千」は単位の一部 (倍率 1)", () => {
    expect(isScalePrefixPartOfUnit("千", "千円")).toBe(true);
  });

  it("★unit=人 の「万」はスケール (倍率 1e4)", () => {
    expect(isScalePrefixPartOfUnit("万", "人")).toBe(false);
  });

  it("百万円 の「百万」も単位の一部", () => {
    expect(isScalePrefixPartOfUnit("百万", "百万円")).toBe(true);
  });

  it("単位が無ければ false", () => {
    expect(isScalePrefixPartOfUnit("千", null)).toBe(false);
  });
});

describe("unitScaleMultiplier", () => {
  it("単位に埋まった倍率を返す", () => {
    expect(unitScaleMultiplier("千円")).toBe(1000);
    expect(unitScaleMultiplier("百万円")).toBe(1e6);
    expect(unitScaleMultiplier("円")).toBe(1);
  });

  it("解釈できなければ null (1 にフォールバックしない)", () => {
    expect(unitScaleMultiplier("学級･講座")).toBeNull();
  });
});

describe("基底単位の表は同じ表記を二重に持たない", () => {
  // 先に書いた行が後の行を隠すので、同じ表記の 2 行目は到達しない (kg/m2 が body-mass-index と bmi で重なっていた)。
  // matchBaseUnit は大文字小文字ゆれも畳んで引くので、重なりも小文字で数える。
  const source = readFileSync(resolve(__dirname, "../unit-semantics.ts"), "utf8");
  const table = source.slice(source.indexOf("const BASE_UNITS"), source.indexOf("];", source.indexOf("const BASE_UNITS")));
  const tokens = [...table.matchAll(/^\s*\["([^"]+)",\s*"[^"]+"\],/gm)].map((match) => match[1].toLowerCase());

  it("表を読み取れている (空振り防止)", () => {
    expect(tokens.length).toBeGreaterThan(50);
    expect(tokens).toContain("kg/m2");
  });

  it("どの表記も 1 回だけ登録されている", () => {
    const duplicated = tokens.filter((token, index) => tokens.indexOf(token) !== index);
    expect(duplicated).toEqual([]);
  });
});
