import { describe, expect, it } from "vitest";

import {
  applyValueScale,
  checkCombinationUnitsAgree,
  checkMoneyUnitScale,
  moneyUnitExponent,
  pinnedClassUnit,
  resolvePinnedSourceUnit,
} from "../money-unit";
import { KNOWN_UNIT_SAMPLES, parseUnit } from "../unit/unit-semantics";

/**
 * 金額単位ラダー判定の感度と非感度を両方向で固定する。
 *
 * 全 PASS は「ゲートが何も見ていない」状態と区別がつかないので、
 * (a) 正当なデータで発火しないこと (b) 実際の欠陥で発火すること を両方テストする。
 */

describe("moneyUnitExponent", () => {
  it("金額族を 10 の指数へ写す", () => {
    expect(moneyUnitExponent("円")).toBe(0);
    expect(moneyUnitExponent("千円")).toBe(3);
    expect(moneyUnitExponent("万円")).toBe(4);
    expect(moneyUnitExponent("百万円")).toBe(6);
    expect(moneyUnitExponent("億円")).toBe(8);
    expect(moneyUnitExponent("1,000万円")).toBe(7); // 林業産出額の表の書き方
  });

  it("前後の空白を無視する (e-Stat の @unit は空白を含むことがある)", () => {
    expect(moneyUnitExponent(" 千円 ")).toBe(3);
  });

  it("金額族外は null (倍率の有無が文字列から確定できないため判定しない)", () => {
    // ★「十人」は倍率つきだが金額ではない。同型のバグは起こりうるが族を広げない
    for (const u of ["人", "十人", "％", "%", "時間", "歳", "年", "件", "", "  "]) {
      expect(moneyUnitExponent(u), u).toBeNull();
    }
    expect(moneyUnitExponent(null)).toBeNull();
    expect(moneyUnitExponent(undefined)).toBeNull();
  });
});

describe("checkMoneyUnitScale — 発火しないケース", () => {
  it("原単位と同じ unit を宣言なしで使う (nurse-salary の実形)", () => {
    // 賃金構造基本統計 tab10 @unit=千円 / config unit=千円 / 変換なし
    const v = checkMoneyUnitScale({
      sourceUnit: "千円",
      configUnit: "千円",
      declaredScale: 1,
    });
    expect(v.kind).toBe("ok");
  });

  it("千円 → 万円 を 0.1 で宣言してあれば通る (本修正後の年収系)", () => {
    const v = checkMoneyUnitScale({
      sourceUnit: "千円",
      configUnit: "万円",
      declaredScale: 0.1,
    });
    expect(v).toEqual({ kind: "ok", expectedScale: 0.1 });
  });

  it("円 → 百万円 (10^-6) も浮動小数誤差で落ちない", () => {
    const v = checkMoneyUnitScale({
      sourceUnit: "円",
      configUnit: "百万円",
      declaredScale: 1e-6,
    });
    expect(v.kind).toBe("ok");
  });

  it("金額族外はスキップする — 誤検知を出さないことが最優先", () => {
    expect(
      checkMoneyUnitScale({ sourceUnit: "十人", configUnit: "人", declaredScale: 1 }).kind,
    ).toBe("skip");
    expect(
      checkMoneyUnitScale({ sourceUnit: "千円", configUnit: "世帯", declaredScale: 1 }).kind,
    ).toBe("skip");
  });

  it("原単位が取れなければスキップ (@unit を持たない表がある)", () => {
    for (const s of [null, undefined, "", "   "]) {
      expect(
        checkMoneyUnitScale({ sourceUnit: s, configUnit: "万円", declaredScale: 1 }).kind,
        String(s),
      ).toBe("skip");
    }
  });
});

describe("checkMoneyUnitScale — 発火するケース", () => {
  it("千円の値に万円ラベルを付けた実際の欠陥を検出する", () => {
    // 2026-08-05 に見つかった年収系 39 件の状態 (修正前)
    const v = checkMoneyUnitScale({
      sourceUnit: "千円",
      configUnit: "万円",
      declaredScale: 1,
    });
    expect(v).toEqual({
      kind: "mismatch",
      sourceUnit: "千円",
      configUnit: "万円",
      declaredScale: 1,
      expectedScale: 0.1,
    });
  });

  it("換算の向きを逆にした場合も検出する", () => {
    const v = checkMoneyUnitScale({
      sourceUnit: "千円",
      configUnit: "万円",
      declaredScale: 10,
    });
    expect(v.kind).toBe("mismatch");
  });

  it("桁が 1 つずれた宣言を検出する", () => {
    const v = checkMoneyUnitScale({
      sourceUnit: "円",
      configUnit: "万円",
      declaredScale: 0.001, // 正しくは 0.0001
    });
    expect(v.kind).toBe("mismatch");
    if (v.kind === "mismatch") expect(v.expectedScale).toBeCloseTo(1e-4, 12);
  });
});

describe("checkCombinationUnitsAgree", () => {
  it("同一単位の線形結合は通る (年収 = tab08 千円 ×12 + tab12 千円 ×1)", () => {
    expect(checkCombinationUnitsAgree(["千円", "千円"])).toEqual({ kind: "ok" });
  });

  it("単位が混ざる結合は検出する (千円と十人は足せない)", () => {
    expect(checkCombinationUnitsAgree(["千円", "十人"])).toEqual({
      kind: "mismatch",
      units: ["千円", "十人"],
    });
  });

  it("比較できる単位が 2 つ未満ならスキップする", () => {
    expect(checkCombinationUnitsAgree(["千円"]).kind).toBe("skip");
    expect(checkCombinationUnitsAgree([null, "千円"]).kind).toBe("skip");
    expect(checkCombinationUnitsAgree([]).kind).toBe("skip");
  });
});

describe("applyValueScale", () => {
  it("未宣言・1 なら値を変えない (既存 2,000 件超に影響を出さない)", () => {
    expect(applyValueScale(1234, undefined)).toBe(1234);
    expect(applyValueScale(1234, 1)).toBe(1234);
  });

  it("欠測は欠測のまま — 0 を捏造しない", () => {
    expect(applyValueScale(null, 0.1)).toBeNull();
    expect(applyValueScale(null, undefined)).toBeNull();
  });

  it("千円 → 万円 (実際の欠陥 cook-annual-income の値)", () => {
    // 4153.9 * 0.1 は 2 進で 415.39000000000004 になる。有効桁で丸めて残差だけ落とす
    expect(applyValueScale(4153.9, 0.1)).toBe(415.39);
  });

  it("百万円 → 円 (実際の欠陥 book-magazine-retail-annual-sales の値)", () => {
    expect(applyValueScale(509046, 1_000_000)).toBe(509_046_000_000);
  });

  it("整数は精度を落とさずそのまま返す (16 桁以上でも丸めない)", () => {
    expect(applyValueScale(1_234_567_890_123_456, 1_000_000)).toBe(
      1_234_567_890_123_456 * 1_000_000,
    );
  });

  it("0 は 0 のまま (0 円の県を消さない)", () => {
    expect(applyValueScale(0, 0.1)).toBe(0);
  });

  it("不正な scale は無視する (壊れた宣言で値を化けさせない)", () => {
    expect(applyValueScale(100, Number.NaN)).toBe(100);
    expect(applyValueScale(100, Number.POSITIVE_INFINITY)).toBe(100);
  });
});

describe("pinnedClassUnit", () => {
  it("商業動態統計の「単位」軸は項目名を単位として読み、桁違いの config を見つけられる", () => {
    const sourceUnit = pinnedClassUnit("単位_db", { name: "百万円", unit: null });
    expect(sourceUnit).toBe("百万円");
    expect(checkMoneyUnitScale({ sourceUnit, configUnit: "百万円", declaredScale: 1 }).kind).toBe("ok");
    expect(checkMoneyUnitScale({ sourceUnit, configUnit: "億円", declaredScale: 1 }).kind).toBe("mismatch");
  });

  it("ほかの軸の項目名は単位と見なさず、@unit があればそれを使う", () => {
    expect(pinnedClassUnit("表頭_集計項目_db", { name: "販売額等", unit: null })).toBeNull();
    expect(pinnedClassUnit("単位_db", { name: "百万円", unit: "千円" })).toBe("千円");
    expect(pinnedClassUnit(undefined, undefined)).toBeNull();
  });

  it("経済構造実態調査は項目名の末尾の【百万円】を単位として読み、単位でない【】は読まない", () => {
    expect(pinnedClassUnit("集計項目", { name: "製造品出荷額等【百万円】", unit: null })).toBe("百万円");
    // 企業活動基本調査の「売上高_百万円」。「企業数_社」は金額ではない
    expect(pinnedClassUnit("表頭", { name: "売上高_百万円", unit: null })).toBe("百万円");
    expect(pinnedClassUnit("表頭", { name: "企業数_社", unit: null })).toBeNull();
    expect(pinnedClassUnit("銘柄", { name: "豚肉（国産品）【バラ】", unit: null })).toBeNull();
  });

  it("項目名の末尾の（百万円）を単位として読み、分類に付いた別の単位より優先する", () => {
    expect(pinnedClassUnit("集計項目", { name: "出荷額（百万円）", unit: null })).toBe("百万円");
    expect(pinnedClassUnit("項目", { name: "加工事業_販売高（千円）", unit: "組合" })).toBe("千円");
    expect(pinnedClassUnit("項目", { name: "豚肉（国産品）", unit: null })).toBeNull();
  });

  it("「１か月，円」は後ろの円を単位として読み、「10億円」は 10^9 として照合する", () => {
    expect(pinnedClassUnit("品目", { name: "月謝", unit: "１か月，円" })).toBe("円");
    expect(checkMoneyUnitScale({ sourceUnit: "10億円", configUnit: "億円", declaredScale: 10 }).kind).toBe("ok");
    expect(checkMoneyUnitScale({ sourceUnit: "10億円", configUnit: "億円", declaredScale: 1 }).kind).toBe("mismatch");
  });
});

describe("resolvePinnedSourceUnit", () => {
  it("pin された軸が 1 つだけ単位を持つなら確定する (社会・人口統計体系の実形)", () => {
    // tab(観測値) は単位を持たず cat01(指標) だけが持つ。cat01 を 1 コードに pin してあるので確定する
    expect(resolvePinnedSourceUnit([null, "千円"])).toEqual({ kind: "ok", unit: "千円" });
  });

  it("同じ単位が複数の軸から取れても確定する", () => {
    expect(resolvePinnedSourceUnit(["百万円", "百万円"])).toEqual({
      kind: "ok",
      unit: "百万円",
    });
  });

  it("前後の空白を無視する (e-Stat の @unit は空白を含むことがある)", () => {
    expect(resolvePinnedSourceUnit([" 千円 "])).toEqual({ kind: "ok", unit: "千円" });
  });

  it("異なる単位が混ざるときは決めない — 推測で選ぶと 10^k ズレを作り直す", () => {
    expect(resolvePinnedSourceUnit(["千円", "％"])).toEqual({
      kind: "ambiguous",
      units: ["千円", "％"],
    });
  });

  it("どの軸も単位を宣言していなければ none (取れなかったことを整合に混ぜない)", () => {
    expect(resolvePinnedSourceUnit([]).kind).toBe("none");
    expect(resolvePinnedSourceUnit([null, undefined, ""]).kind).toBe("none");
  });

  it("解決した単位はそのまま checkMoneyUnitScale の入力になる (実際の欠陥 2 件を再現)", () => {
    // 0000010107 書籍・雑誌小売業年間商品販売額: 原単位 百万円 に対し config は 円
    const resolved = resolvePinnedSourceUnit([null, "百万円"]);
    expect(resolved.kind).toBe("ok");
    const v = checkMoneyUnitScale({
      sourceUnit: resolved.kind === "ok" ? resolved.unit : null,
      configUnit: "円",
      declaredScale: 1,
    });
    expect(v.kind).toBe("mismatch");
    if (v.kind === "mismatch") expect(v.expectedScale).toBe(1_000_000);
  });
});

describe("moneyUnitExponent は単位の正典 (unit-semantics) から導出する", () => {
  it("旧来の金額族 8 単位の指数が変わらない", () => {
    const legacy: Record<string, number> = { 円: 0, 千円: 3, 万円: 4, 十万円: 5, 百万円: 6, 千万円: 7, 億円: 8, 兆円: 12 };
    for (const [unit, exp] of Object.entries(legacy)) expect(moneyUnitExponent(unit)).toBe(exp);
  });

  it("parseUnit が金額 (分母なし) と解釈する語彙すべてで指数が一致する", () => {
    for (const unit of KNOWN_UNIT_SAMPLES) {
      const p = parseUnit(unit);
      const expected = p.dimension === "currency" && !p.hasDenominator ? p.scaleExponent : null;
      expect(moneyUnitExponent(unit)).toBe(expected);
    }
  });

  it("分母つき・金額以外・空は族外 (null)", () => {
    expect(moneyUnitExponent("円（1人当たり）")).toBeNull();
    expect(moneyUnitExponent("人")).toBeNull();
    expect(moneyUnitExponent("十人")).toBeNull();
    expect(moneyUnitExponent("")).toBeNull();
    expect(moneyUnitExponent(null)).toBeNull();
  });
});
