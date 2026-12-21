import "server-only";

import { buildRollout, loadRolloutInputs } from "@stats47/ops/products/lib/data-pack-rollout-io.mjs";

import { projectRoot } from "./project-root";
import { wrap } from "./state-io";

/**
 * データ商品の全件検収 (DATA-PACK-ROLLOUT-01)。商品×工程・候補・差異は画面の外の関数が正本から作る。
 * 画面は読むだけで、進捗の写しを持たない。未公開の原稿の本文と有料データは読まない (検査記録の件数と SHA だけ)。
 */
export type RolloutStatus = "done" | "prototype" | "awaiting-approval" | "awaiting-observation" | "stopped" | "not-applicable" | "incomplete";
export type RolloutCell = { status: RolloutStatus; label: string; basis: string; realDataVerified?: boolean; unverified?: string[] };
export type SalesStage = { id: string; label: string; reached: boolean; basis: string };
export type RolloutRow = {
  productId: string | null;
  articleKey: string;
  name: string;
  line: string | null;
  priceYen: number | null;
  sales: { salesYen: number | null; pageViews: number | null };
  breakEven: { fixedYen: number; marginYen: number; units: number | null } | null;
  profit: { listPriceYen: number | null; netPerSaleYen: number | null; units: number | null; refunds: number | null; netRevenueYen: number | null; supportCostYen: number | null; fixedCostYen: number | null; contributionYen: number | null; verdict: string };
  priority: number | null;
  nextAction: string;
  phases: Record<string, RolloutCell>;
  stages: { sold: SalesStage[]; candidate: SalesStage[]; soldStage: string; candidateStage: string; judgement: string };
  accepted: boolean;
};
export type Rollout = {
  asOf: string;
  matrix: RolloutRow[];
  phases: { id: string; name: string; total: number; counts: Record<RolloutStatus, number>; incompleteIds: string[] }[];
  candidateRows: { id: string; name: string; form: string; verdictLabel: string | null; reason: string | null; reopen: string | null; status: RolloutCell; delivery: { version: string; passed: boolean; checks: number; files: number; status: string; device: string; deviceVerified: boolean; deviceExcluded: boolean } | null; productization: { title: string; buyer: string; priceYenProposal: number; netPerSaleYen: number; requiredSales: number | null; recommendation: string } | null }[];
  baselineDiff: { addedProducts: string[]; removedProducts: string[]; addedCandidates: string[]; removedCandidates: string[] };
  population: { anomalies: { kind: string; ref: string; reason: string }[] };
  measurement: { week: string | null; products: { productId: string; I: number | null; C: number | null; CI: number | null; B: number | null; O: number | null; OB: number | null; units: number | null; salesCoverage: string; byCta: Record<string, { B: number | null; O: number | null; rate: number | null }> }[] };
  failures: string[];
};

export function readRollout() {
  return wrap(() => buildRollout(loadRolloutInputs(projectRoot())) as unknown as Rollout);
}
