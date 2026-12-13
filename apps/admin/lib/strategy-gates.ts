/**
 * 事業戦略 §5「意思決定ゲートと実行順」のゲート表を、既存の判定につないで 通過・未達・判定元なし に並べる。
 * ファイルは読まない (読むのは lib/server/strategy-gates.ts)。
 *
 * ★ここで判定を作らない。既存の判定 (アフィリエイト pilot readiness・売上の計測範囲) と、
 *   画面の外の判定関数 (@stats47/ops/metrics/strategy-gate-judges.mjs: 計測・トラフィック拡大・商品横展開) の結果を写すだけにする。
 *   判定する関数や state が無い行は「判定元なし」と出し、推測で通過・未達にしない。
 *   表の行が増減したら issues に出し、tests/unit/strategy-gates.test.ts が現物の表で止める。
 *   B2B基盤 の行には、行政向け商品の聞き取りの件数 (lib/admin-stat-pilot.ts) を並べる。聞き取り台帳は
 *   通過・未達を決める記録を持たないので、状態は「判定元なし」のままにする。
 */

import { MEASUREMENT_MAX_AGE_MS } from "@stats47/ops/measurement/sources.mjs";

import type { AdminStatPilotProgress } from "./admin-stat-pilot";

export type GateState = "pass" | "fail" | "no-source";

/** §5 の表の行。行を足す・消すときは SOURCES とそろえる (テストが現物の表と照合する) */
export const GATE_NAMES = ["計測", "AdSense", "アフィ横展開", "トラフィック拡大", "商品横展開", "B2B基盤"] as const;
export type GateName = (typeof GATE_NAMES)[number];

export interface GateRow {
  name: string;
  passCondition: string;
  onFail: string;
}

/** 既存のゲート (status が ready のときだけ通過)。generatedAt は state を作った時刻 */
export interface GateStatus {
  status: string;
  reasons: string[];
  generatedAt: string | null;
}

export interface GateInputs {
  /** judgeAdsenseMeasurementGate の結果 (AdSense の page type・device・placement 別の週次記録)。読めなければ null */
  adsenseMeasurement: ExternalJudgment | null;
  /** data/affiliate/affiliate-pilot-readiness-latest.json の readiness。読めなければ null */
  pilotReadiness: GateStatus | null;
  /** 売上の計測範囲 (lib/server/revenue.ts の coverage) の AdSense の行。読めなければ null */
  adsenseCoverage: { state: "measured" | "unmeasured"; note: string } | null;
  /** data/products/admin-stat-interviews.json から導いた、行政向け商品の検証の進み具合 */
  adminStatPilot: AdminStatPilotProgress;
  /** judgeTrafficGate の結果。閾値か記録を読めなければ null */
  traffic: ExternalJudgment | null;
  /** judgeProductExpansionGate の結果。実験と pilot を読めなければ null */
  productExpansion: (ExternalJudgment & { lacking: string[] }) | null;
  /** 判定した時刻 (ISO)。既存のゲートの state がこれより古すぎれば判定に使わない */
  asOf: string;
}

/** 画面の外の判定関数が返す状態と理由 */
export interface ExternalJudgment {
  state: GateState;
  note: string;
}

export interface GateView extends GateRow {
  state: GateState;
  /** 判定元の名前 (どの state・関数の値か)。無ければ「なし」 */
  source: string;
  /** 判定元の明細を見る画面。無ければ null */
  href: string | null;
  note: string;
  /** note の下に 1 行ずつ並べる明細 (行政向け商品の検証の件数・段階・次の判断点)。無ければ空 */
  details: string[];
}

export interface GateBoard {
  rows: GateView[];
  /** 表の行と判定元の対応の食い違い (行の増減) */
  issues: string[];
}

type Judgment = Pick<GateView, "state" | "source" | "href" | "note"> & { details?: string[] };

const EXPECTED_HEADER = ["Gate", "通過条件", "未達時"];
const READY = "ready";

/** `[`文書.md`](./文書.md)` → 文書.md。強調とコード記法も外す */
function plainText(cell: string): string {
  return cell
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .trim();
}

/** mdTableAfter (state-io) の結果を行にする。列の見出しが変わっていたら読まない */
export function gateRowsFromTable(table: { header: string[]; rows: string[][] } | null): GateRow[] {
  if (!table) throw new Error("事業戦略 §5 にゲートの表が無い");
  if (table.header.join("|") !== EXPECTED_HEADER.join("|")) {
    throw new Error(`事業戦略 §5 のゲート表の列が変わった: ${table.header.join(" / ")} (想定 ${EXPECTED_HEADER.join(" / ")})`);
  }
  return table.rows.map(([name, passCondition, onFail]) => ({
    name: plainText(name ?? ""),
    passCondition: plainText(passCondition ?? ""),
    onFail: plainText(onFail ?? ""),
  }));
}

/**
 * 既存のゲートの state を写す。state を作った時刻が、計測の記録を「今の値」として使える期間 (MEASUREMENT_MAX_AGE_MS = 8 日) より
 * 古ければ判定に使わない (作る処理が止まった state を「通過」と出し続けないため。2026-12-03 に週次のアフィリエイトの取得を消した)。
 */
function fromGate(gate: GateStatus | null, source: string, href: string, asOf: string): Judgment {
  if (!gate) return { state: "no-source", source, href, note: "判定元の state を読めない" };
  if (!gate.status || gate.status === "unknown") return { state: "no-source", source, href, note: "判定元の state に status が無い" };
  if (gate.generatedAt) {
    const ageMs = Date.parse(asOf) - Date.parse(gate.generatedAt);
    if (ageMs > MEASUREMENT_MAX_AGE_MS) {
      return { state: "no-source", source, href, note: `state が ${Math.floor(ageMs / 86_400_000)} 日前 (${gate.generatedAt.slice(0, 10)}) で古く、判定に使わない` };
    }
  }
  const at = gate.generatedAt ? `・${gate.generatedAt.slice(0, 10)} 時点` : "";
  const reasons = gate.reasons.length ? `: ${gate.reasons.join(" / ")}` : "";
  return { state: gate.status === READY ? "pass" : "fail", source, href, note: `status=${gate.status}${reasons}${at}` };
}

const noSource = (note: string): Judgment => ({ state: "no-source", source: "なし", href: null, note });

const SOURCES: Record<GateName, (inp: GateInputs) => Judgment> = {
  計測: ({ adsenseMeasurement }) => {
    const source = "AdSense の内訳の週次記録 (judgeAdsenseMeasurementGate)";
    if (!adsenseMeasurement) return { state: "no-source", source, href: "/ads/results", note: "判定元の記録を読めない" };
    return { state: adsenseMeasurement.state, source, href: "/ads/results", note: adsenseMeasurement.note };
  },
  AdSense: (inp) => {
    const source = "売上の計測範囲 (AdSense)";
    const c = inp.adsenseCoverage;
    if (!c) return { state: "no-source", source, href: "/strategy/revenue", note: "判定元の state を読めない" };
    return { state: c.state === "measured" ? "pass" : "fail", source, href: "/strategy/revenue", note: `${c.state}: ${c.note}` };
  },
  アフィ横展開: (inp) => fromGate(inp.pilotReadiness, "アフィリエイト pilot の readiness", "/ads/results", inp.asOf),
  トラフィック拡大: ({ traffic }) => {
    const source = "T1〜T4 の閾値と 28 日 PV (judgeTrafficGate)";
    if (!traffic) return { state: "no-source", source, href: null, note: "判定元の state を読めない" };
    return { state: traffic.state, source, href: null, note: traffic.note };
  },
  商品横展開: ({ productExpansion }) => {
    const source = "実験と pilot (judgeProductExpansionGate)";
    const href = "/strategy/pilots";
    if (!productExpansion) return { state: "no-source", source, href, note: "判定元の state を読めない" };
    return { state: productExpansion.state, source, href, note: productExpansion.note, details: productExpansion.lacking };
  },
  B2B基盤: ({ adminStatPilot: p }) => ({
    state: "no-source",
    source: "行政向け商品の聞き取り台帳 (件数だけ)",
    href: null,
    note: "通過・未達を決める記録 (支払者・購入条件の確定、有償取引の需要) を置く欄が台帳に無い",
    details: [
      `聞き取り: ${p.interviewCount}`,
      `次の判断点: ${p.nextDecision}`,
      ...p.gaps.map((gap) => `台帳の欠け: ${gap}`),
    ],
  }),
};

const isGateName = (name: string): name is GateName => (GATE_NAMES as readonly string[]).includes(name);

export function buildGateBoard(rows: GateRow[], inputs: GateInputs): GateBoard {
  const views = rows.map((row): GateView => {
    const judgment = isGateName(row.name) ? SOURCES[row.name](inputs) : noSource("表に増えた行。判定元の対応が未定義");
    return { ...row, details: [], ...judgment };
  });
  const names = rows.map((r) => r.name);
  const added = names.filter((n) => !isGateName(n));
  const removed = GATE_NAMES.filter((n) => !names.includes(n));
  return {
    rows: views,
    issues: [
      ...(added.length ? [`ゲート表に行が増えた: ${added.join("・")} (判定元の対応が未定義)`] : []),
      ...(removed.length ? [`ゲート表から行が消えた: ${removed.join("・")}`] : []),
    ],
  };
}
