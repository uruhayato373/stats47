import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PilotCriteria } from "@/app/strategy/pilots/pilot-criteria";
import { buildPilotBoard, type PilotInputs, type PilotSpec } from "@/lib/pilot-board";

const INPUTS: PilotInputs = { today: "2026-11-30", navClicks: [], sales: [], note: null, experiments: [], improvementDue: {} };
const SPEC: PilotSpec = {
  id: "kdp",
  title: "KDP",
  route: "コンテンツ販売",
  card: "KDP-EXPANSION-01",
  schedule: { kind: "window", start: null, startEvidence: "未公開", windowDays: 56 },
  metrics: [{ label: "販売数", kind: "sales-ledger", channel: "kdp", productIds: [] }],
};
const html = (spec: PilotSpec) =>
  renderToStaticMarkup(createElement(PilotCriteria, { criteria: buildPilotBoard([spec], INPUTS)[0].criteria }));

describe("pilot ボードの合格・撤退の基準", () => {
  it("台帳に基準が無い pilot は、合格と撤退の両方を「基準なし」と表示する", () => {
    expect(html(SPEC).match(/基準なし/g)).toHaveLength(2);
  });

  it("台帳の基準はそのまま表示し、無い側だけを「基準なし」にする", () => {
    const both = html({ ...SPEC, criteria: { pass: "購入 3 件以上", stop: "購入 0" } });
    expect(both).toContain("購入 3 件以上");
    expect(both).toContain("購入 0");
    expect(both).not.toContain("基準なし");
    expect(html({ ...SPEC, criteria: { stop: "購入 0" } }).match(/基準なし/g)).toHaveLength(1);
  });

  it("開始前の pilot も、開始日から数える判定日の決め方は持つ", () => {
    expect(buildPilotBoard([SPEC], INPUTS)[0]).toMatchObject({ judgeDate: null, hasJudgeRule: true });
  });
});
