import { describe, expect, it } from "vitest";

import { buildAiContentCriticPrompt, parseAiContentCriticVerdict } from "../ai-content-critic";

describe("AI content critic", () => {
  it("PASS と MAJOR が矛盾したら決定的に REVISE へ倒す", () => {
    const result = parseAiContentCriticVerdict(
      JSON.stringify({
        verdict: "PASS",
        issues: [{ section: "insights", severity: "MAJOR", message: "地域分析と重複" }],
      }),
    );
    expect(result.verdict).toBe("REVISE");
  });

  it("MINOR だけの PASS は保持する", () => {
    expect(
      parseAiContentCriticVerdict(
        JSON.stringify({
          verdict: "PASS",
          issues: [{ section: "faq", severity: "MINOR", message: "軽微" }],
        }),
      ).verdict,
    ).toBe("PASS");
  });

  it("批評 prompt は独立レビューと修正文非生成を明示する", () => {
    const prompt = buildAiContentCriticPrompt("sample-key", { insights: "sample" });
    expect(prompt).toContain("独立レビュアー");
    expect(prompt).toContain("修正文は作らず");
    expect(prompt).toContain("sample-key");
  });

  it("照合表は観測値から作り、サイト固有の地方区分を外部事実と混同しない", () => {
    // 県別解説は生成しない (2026-12-08)。FAQ の平均・県数の照合は、生成に渡した観測値から作る表で続ける
    const prompt = buildAiContentCriticPrompt("sample-key", { insights: "sample" }, [
      { areaName: "北海道", rank: 1, value: 20 },
      { areaName: "青森県", rank: 2, value: 10 },
    ]);
    expect(prompt).toContain("北海道・東北: 北海道、青森県");
    expect(prompt).toContain("観測値から算出した都道府県の単純平均=15");
    expect(prompt).toContain("- 青森県: rank=2, value=10");
    expect(prompt).toContain("外部ソースに対する正確性を保証しない");
  });

  it("表示単位のある指標は、生成のプロンプトと同じ単位で照合表を書く", () => {
    const prompt = buildAiContentCriticPrompt("business-tax", { insights: "sample" }, [
      { areaName: "東京都", rank: 1, value: 1544976077 },
      { areaName: "鳥取県", rank: 2, value: 14040236 },
    ], { unit: "億円", factor: 0.00001, precision: 0 });
    expect(prompt).toContain("- 東京都: rank=1, value=15,450億円");
    expect(prompt).not.toContain("1544976077");
  });

  it("観測値が無ければ照合表なしと明示する", () => {
    expect(buildAiContentCriticPrompt("sample-key", { insights: "sample" })).toContain("照合表なし");
  });
});
