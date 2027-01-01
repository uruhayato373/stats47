import { describe, expect, it } from "vitest";

import {
  hasExpectedCoverage,
  INLAND_PREFECTURES,
  isAggregateAreaName,
  lookupPrefectureCode,
  normalizeAreaName,
  PREFECTURES,
  resolveAreaAxis,
  selectRowGroup,
  surveyYearFromDate,
  surveyYearFromTable,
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
    expect(normalizeAreaName("【都道府県】_大坂")).toBe("大阪");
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

  it("行の無い県があっても番号付きの県を採り、番号の無い「北海道」(森林管理局) は県としない", () => {
    const r = resolveAreaAxis(numbered("").filter((m) => m.code !== "1023"), "name");
    expect(r.byCode.size).toBe(46);
    expect(r.byCode.has("1002")).toBe(false);
    expect(r.missingPrefectures).toEqual([PREFECTURES[14].name]);
  });
});

describe("resolveAreaAxis — name (表の独自の通し番号を付ける表)", () => {
  const serial = (label: (n: number, name: string) => string) =>
    PREFECTURES.map((p, i) => ({ code: `item-${i + 8}`, name: label(i + 1, p.name) }));

  it("「関東_15山梨」「【01】北海道」の番号は県コードと違うので、名前で県を決める", () => {
    // 総合農協統計表は山梨を 15 番に置く (県コードは 19)
    const order = [...PREFECTURES].sort((x, y) => (x.name === "山梨県" ? -1 : y.name === "山梨県" ? 1 : 0));
    const members = [
      { code: "001", name: "平29(2017)" },
      ...order.map((p, i) => ({ code: String(i + 8), name: `関東_${i + 1}${p.name.replace(/[都府県]$/, "")}` })),
      { code: "099", name: "関東_小計" },
    ];
    const { byCode, missingPrefectures } = resolveAreaAxis(members, "name");
    expect(missingPrefectures).toEqual([]);
    expect(byCode.size).toBe(47);
    expect(byCode.get("8")).toBe("19000");
    expect(resolveAreaAxis(serial((i, name) => `【${String(100 + i).slice(1)}】${name}`), "name").byCode.size).toBe(47);
  });

  it("番号が 1〜47 の通しでなければ、番号付きとしては解決しない", () => {
    const members = serial((i, name) => `関東_${Math.min(i, 46)}${name}`);
    expect(resolveAreaAxis(members, "name").byCode.size).toBeLessThan(47);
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

  it("except-okinawa は沖縄県だけの欠けを許し、別の県の欠けと欠けなしは許さない", () => {
    expect(hasExpectedCoverage(["沖縄県"], "except-okinawa")).toBe(true);
    expect(hasExpectedCoverage(["奈良県"], "except-okinawa")).toBe(false);
    expect(hasExpectedCoverage(["沖縄県", "奈良県"], "except-okinawa")).toBe(false);
    expect(hasExpectedCoverage([], "except-okinawa")).toBe(false);
  });

  it("名指しした県ちょうどの欠けだけを許す (米の生産費は東京都・沖縄県の行が無い)", () => {
    const coverage = { missing: ["東京都", "沖縄県"] };
    expect(hasExpectedCoverage(["東京都", "沖縄県"], coverage)).toBe(true);
    expect(hasExpectedCoverage(["東京都"], coverage)).toBe(false);
    expect(hasExpectedCoverage(["東京都", "大阪府"], coverage)).toBe(false);
    expect(hasExpectedCoverage(["東京都", "大阪府", "沖縄県"], coverage)).toBe(false);
    expect(hasExpectedCoverage([], coverage)).toBe(false);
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

describe("surveyYearFromTable — 調査時期が 0 の古い表は統計名の年を使う", () => {
  it.each([
    ["社会教育調査 平成２０年度 統計表 公民館調査（公民館）", "2008"],
    ["平成８年～令和２年患者調査 平成20年患者調査 閲覧（報告書非掲載表）", "2008"],
    ["学校教員統計調査 平成１９年度 閲覧公表", "2007"],
  ])("%s → %s", (STATISTICS_NAME, want) => {
    expect(surveyYearFromTable({ SURVEY_DATE: 0, STATISTICS_NAME })).toBe(want);
  });

  it("調査時期があればそれを使い、統計名の年は見ない", () => {
    expect(surveyYearFromTable({ SURVEY_DATE: "201804-201903", STATISTICS_NAME: "平成２０年度 統計表" })).toBe("2018");
  });

  it("年が 1 つに決まらなければ推測しない", () => {
    for (const STATISTICS_NAME of ["人口動態調査", "平成８年～令和２年患者調査", "平成17年 平成22年 統計表", undefined]) {
      expect(surveyYearFromTable({ SURVEY_DATE: "0", STATISTICS_NAME })).toBeNull();
    }
    expect(surveyYearFromTable({ STATISTICS_NAME: "平成２０年度 統計表" })).toBeNull();
  });

  it("e-Stat の登録の年が値の年と違う表は、訂正の一覧と統計名の年を使う", () => {
    expect(surveyYearFromTable({ "@id": "0003015511", SURVEY_DATE: 200901 })).toBe("2007");
    expect(surveyYearFromTable({ "@id": "0003136313", SURVEY_DATE: "200601-200612" })).toBe("2004");
    const wildlife = { STAT_NAME: { "@code": "00500248" }, STATISTICS_NAME: "野生鳥獣資源利用実態調査 確報 令和２年度野生鳥獣資源利用実態調査" };
    expect(surveyYearFromTable({ ...wildlife, SURVEY_DATE: "202104-202203" })).toBe("2020");
    expect(surveyYearFromTable({ ...wildlife, STATISTICS_NAME: "野生鳥獣資源利用実態調査", SURVEY_DATE: "202104-202203" })).toBeNull();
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

describe("resolveAreaAxis: 県 1 つだけの地方と 2 段の接頭辞", () => {
  const others = PREFECTURES.filter((p) => p.name !== "北海道" && p.name !== "沖縄県").map((p) => ({ code: `p${p.code}`, name: p.name }));

  it("地方の北海道・沖縄と県の行が並ぶ表は、後ろの県の行だけを残す (両方採ると重複行で取り込みが止まる)", () => {
    const members = [{ code: "1002", name: "北海道" }, { code: "1012", name: "沖縄" }, { code: "1013", name: "（都道府県）_北海道" }, ...others, { code: "1059", name: "（都道府県）_沖縄" }];
    const { byCode, missingPrefectures } = resolveAreaAxis(members, "name");
    expect(missingPrefectures).toEqual([]);
    expect([...byCode.keys()].filter((c) => /^10\d\d$/.test(c))).toEqual(["1013", "1059"]);
  });

  it("別の区分が付いた行の重なりは黙って捨てない (重複の検査で止めるため)", () => {
    const members = [{ code: "1", name: "北海道" }, { code: "2", name: "営農活動不明_北海道" }, ...others, { code: "3", name: "沖縄県" }];
    expect([...resolveAreaAxis(members, "name").byCode.values()].filter((c) => c === "01000")).toHaveLength(2);
  });

  it("北海道の行が経済産業局の行しか無い表は、その行を北海道にする。北海道の行があれば使わない", () => {
    const bureau = { code: "0100", name: "北海道経済産業局" };
    const members = [bureau, { code: "0200", name: "東北経済産業局" }, ...others, { code: "3", name: "沖縄県" }];
    expect(resolveAreaAxis(members, "name").byCode.get("0100")).toBe("01000");
    expect(resolveAreaAxis([...members, { code: "9", name: "北海道" }], "name").byCode.has("0100")).toBe(false);
  });

  it("北海道の行が「北海道地方」しか無い表は、その行を北海道にする", () => {
    const region = { code: "42", name: "北海道地方" };
    expect(resolveAreaAxis([region, { code: "43", name: "東北地方" }, ...others, { code: "3", name: "沖縄県" }], "name").byCode.get("42")).toBe("01000");
  });

  it("「関東経済産業局 13 東京都 (百万円)」のように局の名前と単位が付く表を、番号の通しで県と読む", () => {
    const rows = PREFECTURES.map((p, i) => ({ code: `A${i + 1}`, name: `${i === 46 ? "沖縄総合事務局" : "関東経済産業局"} ${i + 1} ${p.name} (百万円)` }));
    const { byCode } = resolveAreaAxis([{ code: "A0", name: "関東経済産業局 計 (百万円)" }, ...rows], "name");
    expect(byCode.size).toBe(47);
    expect([byCode.get("A13"), byCode.get("A47"), byCode.has("A0")]).toEqual(["13000", "47000", false]);
  });

  it("接頭辞が 2 段の名前は最後の部分で県を決める", () => {
    const { byCode } = resolveAreaAxis([{ code: "1", name: "市町村認定_東北_青森" }, { code: "2", name: "01_00_北海道" }, { code: "3", name: "10_00_東北" }], "name");
    expect([...byCode]).toEqual([["1", "02000"], ["2", "01000"]]);
  });

  it("「全国_千葉」は、ほかに県の行が無い表だけで県として読む (ふつうの表では全国の内訳の行を県と取り違える)", () => {
    const national = [{ code: "1", name: "全国" }, { code: "2", name: "全国_千葉" }, { code: "3", name: "全国_静岡" }];
    expect([...resolveAreaAxis(national, "name").byCode]).toEqual([["2", "12000"], ["3", "22000"]]);
    expect([...resolveAreaAxis([...national, { code: "4", name: "青森" }], "name").byCode]).toEqual([["4", "02000"]]);
  });
});

describe("年ごとの全国の行 (共済統計の 2017・2018 年産)", () => {
  it("「2014年」「平成25」「計_2014年」は県名の不明として数えず、県の行だけを読む", () => {
    const members = ["2014年", "平成25", "計_2014年", "北海道", "岩手", "どこか"].map((name, i) => ({ code: String(i), name }));
    const { byCode, unresolved } = resolveAreaAxis(members, "name");
    expect([...byCode.values()]).toEqual(["01000", "03000"]);
    expect(unresolved.map((m) => m.name)).toEqual(["どこか"]);
  });
});

describe("selectRowGroup (企業活動基本調査: 産業と県を縦に並べた軸)", () => {
  it("年ごとに違う書き方から、見出しの行だけを県名にして返す", () => {
    const rows = (names: string[]) => names.map((name, i) => ({ code: String(i), name }));
    const old = rows(["平成20年度", "総合計", "総合計　01 北　海　道", "総合計　47 沖　縄　県", "合計　01 北　海　道", "製造業　01 北　海　道"]);
    expect(selectRowGroup(old, "総合計")).toEqual([{ code: "2", name: "北海道" }, { code: "3", name: "沖縄県" }]);
    const recent = rows(["総合計_総合計_計_2019年度", "総合計_総合計_北海道_2019年度", "総合計_総合計_01_北海道_2024年度", "000_合計_01_北海道_2024年度"]);
    expect(selectRowGroup(recent, "総合計_総合計").map((m) => m.name)).toEqual(["計", "北海道", "北海道"]);
  });

  it("地方の見出しを挟む名前から県を取り、土地と本社の所在地を取り違えない (法人土地基本調査 2003 年)", () => {
    const rows = ["土地所在地　全国計", "土地所在地_北海道ブロック", "土地所在地_東北ブロック", "土地所在地_東北ブロック_青森県", "土地所在地_九州・沖縄ブロック_沖縄県", "本社所在地_東北ブロック_青森県"]
      .map((name, i) => ({ code: String(i), name }));
    const mapping = resolveAreaAxis(selectRowGroup(rows, "土地所在地"), "name");
    expect([...mapping.byCode]).toEqual([["1", "01000"], ["3", "02000"], ["4", "47000"]]);
  });
});
