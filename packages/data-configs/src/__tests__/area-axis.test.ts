import { describe, expect, it } from "vitest";

import {
  hasExpectedCoverage,
  INLAND_PREFECTURES,
  isAggregateAreaName,
  lookupPrefectureCode,
  normalizeAreaName,
  PREFECTURES,
  resolveAreaAxis,
  surveyYearFromDate,
  type AreaAxisMember,
} from "../area-axis";
import {
  fetchPrefectures,
  INLAND_PREFECTURE_CODES,
  PREFECTURE_AREA_CODES,
  prefectureNameOf,
  prefectureShortName,
} from "@stats47/area";
import { PREFECTURE_COUNT } from "../shape-gate";

/** 患者調査 0004026104 の cat03 (実データ・抜粋) */
const PATIENT_CAT03: AreaAxisMember[] = [
  { code: "1", name: "全国" },
  { code: "2", name: "北海道" },
  { code: "3", name: "青森" },
  { code: "4", name: "岩手" },
  { code: "14", name: "東京" },
  { code: "27", name: "京都" },
  { code: "28", name: "大阪" },
  { code: "48", name: "沖縄" },
];

/** 畜産統計 0004047181 の cat01 (実データ・抜粋) */
const DAIRY_CAT01: AreaAxisMember[] = [
  { code: "1001", name: "全国" },
  { code: "1002", name: "全国農業地域_北海道" },
  { code: "1003", name: "全国農業地域_都府県" },
  { code: "1013", name: "都道府県_北海道" },
  { code: "1014", name: "都道府県_青森" },
  { code: "1025", name: "都道府県_東京" },
  { code: "1059", name: "都道府県_沖縄" },
  { code: "1060", name: "関東農政局" },
];

describe("PREFECTURES", () => {
  it("47 県ぴったり", () => {
    expect(PREFECTURES).toHaveLength(47);
  });

  it("コードは 01000〜47000 の昇順", () => {
    expect(PREFECTURES[0].code).toBe("01000");
    expect(PREFECTURES[46].code).toBe("47000");
    const codes = PREFECTURES.map((p) => p.code);
    expect([...codes].sort()).toEqual(codes);
  });
});

describe("normalizeAreaName", () => {
  it.each([
    ["都道府県_北海道", "北海道"],
    ["都道府県_神奈川", "神奈川"],
    ["全国農業地域_九州", "九州"],
  ])("%s → %s", (input, want) => {
    expect(normalizeAreaName(input)).toBe(want);
  });

  it("★北海道の「道」は接尾辞として落とさない", () => {
    expect(normalizeAreaName("北海道")).toBe("北海道");
  });

  it("★接尾辞はここで落とさない (京都 → 京 を作らない)", () => {
    expect(normalizeAreaName("京都府")).toBe("京都府");
    expect(normalizeAreaName("京都")).toBe("京都");
    expect(normalizeAreaName("青森県")).toBe("青森県");
  });

  it("★京都は短縮形・完全形どちらでも 26000 に解決する", () => {
    expect(lookupPrefectureCode("京都")).toBe("26000");
    expect(lookupPrefectureCode("京都府")).toBe("26000");
    // 「京」に潰れていたら解決できない
    expect(lookupPrefectureCode("京")).toBeNull();
  });
});

describe("isAggregateAreaName", () => {
  it.each(["全国", "全国農業地域_九州", "関東農政局", "都府県", "合計"])(
    "%s は集計行",
    (n) => expect(isAggregateAreaName(n)).toBe(true),
  );

  it.each(["北海道", "青森", "都道府県_東京"])("%s は県", (n) =>
    expect(isAggregateAreaName(n)).toBe(false),
  );
});

describe("resolveAreaAxis — seq-pref (患者調査)", () => {
  it("コード n → 県番号 n-1 に写す", () => {
    const r = resolveAreaAxis(PATIENT_CAT03, "seq-pref");
    expect(r.byCode.get("2")).toBe("01000"); // 北海道
    expect(r.byCode.get("3")).toBe("02000"); // 青森
    expect(r.byCode.get("14")).toBe("13000"); // 東京
    expect(r.byCode.get("48")).toBe("47000"); // 沖縄
  });

  it("全国 (コード 1) は落とす", () => {
    const r = resolveAreaAxis(PATIENT_CAT03, "seq-pref");
    expect(r.byCode.has("1")).toBe(false);
    expect(r.unresolved.map((m) => m.code)).not.toContain("1");
  });

  it("★連番が名前と食い違えば採用しない (県ごと入れ替わるのを防ぐ)", () => {
    // コード 3 は本来 青森 だが 岩手 と名乗っている = 表の並びが想定と違う
    const broken: AreaAxisMember[] = [
      { code: "2", name: "北海道" },
      { code: "3", name: "岩手" },
    ];
    const r = resolveAreaAxis(broken, "seq-pref");
    expect(r.byCode.get("2")).toBe("01000");
    expect(r.byCode.has("3")).toBe(false);
    expect(r.unresolved).toEqual([{ code: "3", name: "岩手" }]);
  });

  it("47 県そろわなければ missingPrefectures に出る", () => {
    const r = resolveAreaAxis(PATIENT_CAT03, "seq-pref");
    expect(r.missingPrefectures.length).toBe(47 - 7); // fixture は 7 県分だけ
    expect(r.missingPrefectures).toContain("岐阜県");
  });

  it("全 48 コードを与えれば 47 県ちょうど解決して欠落ゼロ", () => {
    const all: AreaAxisMember[] = [
      { code: "1", name: "全国" },
      ...PREFECTURES.map((p, i) => ({ code: String(i + 2), name: p.short })),
    ];
    const r = resolveAreaAxis(all, "seq-pref");
    expect(r.byCode.size).toBe(47);
    expect(r.unresolved).toEqual([]);
    expect(r.missingPrefectures).toEqual([]);
  });
});

describe("resolveAreaAxis — name (県番号を前に付ける表)", () => {
  const numbered = (gap: string): AreaAxisMember[] => [
    { code: "1001", name: "2024年4月1日" },
    { code: "1002", name: "北海道" }, // 森林管理局。県の北海道ではない
    ...PREFECTURES.map((p, i) => ({ code: String(1009 + i), name: `${i < 9 ? "１２３４５６７８９"[i] : i + 1}${gap}${p.short}` })),
  ];

  it.each([["国有林野事業統計書「１北海道」", ""], ["医療施設調査「01　　北海道」", "　　"]])("%s を番号と名前の両方で解決する", (_label, gap) => {
    const r = resolveAreaAxis(numbered(gap), "name");
    expect(r.byCode.size).toBe(47);
    expect(r.byCode.get("1009")).toBe("01000");
    expect(r.byCode.has("1002")).toBe(false);
    expect(r.missingPrefectures).toEqual([]);
  });

  it("番号と名前が 1 県でも食い違えば、番号付きとしては解決しない", () => {
    const broken = numbered("").map((m) => (m.code === "1010" ? { ...m, name: "３青森" } : m));
    expect(resolveAreaAxis(broken, "name").missingPrefectures).toContain("青森県");
  });
});

describe("resolveAreaAxis — name (畜産統計)", () => {
  it("都道府県_<名前> を解決する", () => {
    const r = resolveAreaAxis(DAIRY_CAT01, "name");
    expect(r.byCode.get("1013")).toBe("01000"); // 北海道
    expect(r.byCode.get("1014")).toBe("02000"); // 青森
    expect(r.byCode.get("1025")).toBe("13000"); // 東京
    expect(r.byCode.get("1059")).toBe("47000"); // 沖縄
  });

  it("★全国・農業地域・農政局は落とす (北海道の重複を作らない)", () => {
    const r = resolveAreaAxis(DAIRY_CAT01, "name");
    // 1002 = 全国農業地域_北海道 も「北海道」に見えるが集計行なので落ちる
    expect(r.byCode.has("1002")).toBe(false);
    expect(r.byCode.has("1001")).toBe(false);
    expect(r.byCode.has("1060")).toBe(false);
    // 北海道に写るのは 1013 だけ
    expect([...r.byCode.entries()].filter(([, v]) => v === "01000")).toEqual([["1013", "01000"]]);
  });

  it("未知の名前は unresolved に積む (黙って捨てない)", () => {
    const r = resolveAreaAxis([{ code: "9", name: "都道府県_架空" }], "name");
    expect(r.byCode.size).toBe(0);
    expect(r.unresolved).toEqual([{ code: "9", name: "都道府県_架空" }]);
  });

  it("47 県そろう入力なら欠落ゼロ", () => {
    const all = PREFECTURES.map((p, i) => ({
      code: String(1013 + i),
      name: `都道府県_${p.short}`,
    }));
    const r = resolveAreaAxis(all, "name");
    expect(r.byCode.size).toBe(47);
    expect(r.missingPrefectures).toEqual([]);
  });
});

describe("hasExpectedCoverage — 表が対象とする県の範囲", () => {
  it("未宣言なら 1 県でも欠ければ false (従来どおり 47 県を要求する)", () => {
    expect(hasExpectedCoverage([])).toBe(true);
    expect(hasExpectedCoverage(["奈良県"])).toBe(false);
  });

  it("coastal は海のない 8 県ちょうどの欠けだけを許す", () => {
    expect(hasExpectedCoverage([...INLAND_PREFECTURES], "coastal")).toBe(true);
  });

  it("★coastal でも沿岸県の欠け・8 県の一部だけの欠け・欠けなしは false (写像の誤りを宣言で黙らせない)", () => {
    expect(hasExpectedCoverage([...INLAND_PREFECTURES, "青森県"], "coastal")).toBe(false);
    expect(hasExpectedCoverage(INLAND_PREFECTURES.slice(1), "coastal")).toBe(false);
    expect(hasExpectedCoverage([...INLAND_PREFECTURES.slice(1), "青森県"], "coastal")).toBe(false);
    expect(hasExpectedCoverage([], "coastal")).toBe(false);
  });

  it("海面漁業の年次表の地域軸 (全国 + 39 県 + 大海区・振興局) を名前で写すと、欠けは海のない 8 県になる", () => {
    const coastal = PREFECTURES.filter((p) => !INLAND_PREFECTURES.includes(p.name));
    const members: AreaAxisMember[] = [
      { code: "1001", name: "全国" },
      ...coastal.map((p, i) => ({ code: String(1002 + i), name: p.short })),
      { code: "1041", name: "北海道太平洋北区" },
      { code: "1050", name: "宗谷" },
      { code: "1063", name: "(日北)" },
    ];
    const mapping = resolveAreaAxis(members, "name");
    expect(mapping.byCode.size).toBe(39);
    expect(hasExpectedCoverage(mapping.missingPrefectures, "coastal")).toBe(true);
    expect(hasExpectedCoverage(mapping.missingPrefectures)).toBe(false);
  });
});

describe("surveyYearFromDate — time 軸を持たない表の年", () => {
  it.each([
    ["202301-202312", "2023"], // 患者調査 (実データ)
    ["202501-202512", "2025"], // 畜産統計 (実データ)
    ["202502", "2025"],
    ["2023", "2023"],
    [20230101, "2023"],
  ])("%s → %s", (input, want) => {
    expect(surveyYearFromDate(input)).toBe(want);
  });

  it.each([undefined, null, "", "abc", "0000", "9999-01", {}])(
    "★決められないものは null (推測しない): %s",
    (input) => {
      expect(surveyYearFromDate(input)).toBeNull();
    },
  );
});

describe("都道府県マスタは @stats47/area の正本から導出する", () => {
  it("PREFECTURES のコード・名称・短縮名が prefectures.json と prefectureShortName に一致する", () => {
    expect(PREFECTURES).toEqual(
      fetchPrefectures().map((p) => ({
        code: p.prefCode,
        name: p.prefName,
        short: prefectureShortName(p.prefName),
      })),
    );
    expect(PREFECTURES.find((p) => p.code === "01000")?.short).toBe("北海道");
  });

  it("海のない 8 県の名称は INLAND_PREFECTURE_CODES から引く", () => {
    expect(INLAND_PREFECTURES).toEqual(INLAND_PREFECTURE_CODES.map((c) => prefectureNameOf(c)));
  });

  it("shape-gate の PREFECTURE_COUNT は 47 県コード数と一致する", () => {
    expect(PREFECTURE_COUNT).toBe(PREFECTURE_AREA_CODES.length);
    expect(PREFECTURE_COUNT).toBe(47);
  });

  it("seq-pref は配列の並び順ではなく県番号から写像する (沖縄 = 48 → 47000)", () => {
    const { byCode } = resolveAreaAxis([{ code: "48", name: "沖縄県" }, { code: "2", name: "北海道" }], "seq-pref");
    expect(byCode.get("48")).toBe("47000");
    expect(byCode.get("2")).toBe("01000");
  });
});
