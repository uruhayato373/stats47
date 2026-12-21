/**
 * 全件検収の入力を正本から読む (読み取りだけ)。CLI と管理画面が同じ読み方をする。
 * 無い入力 (設計・検査記録・案内の試作設定) は空として扱い、該当工程が「技術的な未完了」になる。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { datasetDir, datasetPath } from "../../../../../config/datasets.mjs";
import { acceptanceFailures, buildMatrix, buildPopulation, diffBaseline, evaluateCandidates, summarizePhases } from "./data-pack-rollout.mjs";
import { measureProducts } from "./data-pack-measure.mjs";

/** 採算の目安に使う運営者の時間単価 (仮定値。2026-12-21 の実行計画「採算の目安」と同じ) */
export const ASSUMED_HOURLY_YEN = 2000;

export function loadRolloutInputs(root) {
  const read = (rel) => JSON.parse(readFileSync(join(root, rel), "utf8"));
  const maybe = (rel, fallback) => (existsSync(join(root, rel)) ? read(rel) : fallback);
  const dir = (id) => {
    const d = datasetDir(id);
    return readdirSync(join(root, d)).filter((n) => n.endsWith(".json")).sort().map((n) => read(`${d}/${n}`));
  };
  return {
    articles: read(datasetPath("note.articles")).articles,
    landings: dir("products.landings"),
    evidence: dir("products.landing-evidence"),
    ledger: read(datasetPath("products.ledger")),
    strategy: read(datasetPath("products.strategy")),
    designs: maybe(datasetPath("products.pack-designs"), { designs: [] }).designs,
    rolloutEvidence: maybe(datasetPath("products.rollout-evidence"), {}),
    guidance: maybe(datasetPath("products.ranking-guidance"), { pilots: [] }),
    measurementInputs: loadMeasurementInputs(root, maybe, read),
  };
}

function loadMeasurementInputs(root, maybe, read) {
  const snapDir = datasetDir("ga4.snapshots");
  const weeks = existsSync(join(root, snapDir)) ? readdirSync(join(root, snapDir)).filter((w) => /^\d{4}-W\d{2}$/.test(w)).sort() : [];
  const week = [...weeks].reverse().find((w) => existsSync(join(root, snapDir, w, "product-referrals.csv"))) ?? null;
  const text = (name) => (week && existsSync(join(root, snapDir, week, name)) ? readFileSync(join(root, snapDir, week, name), "utf8") : null);
  return {
    week,
    referralsCsv: text("product-referrals.csv"),
    navCsv: text("nav-click-surfaces.csv"),
    salesLedger: maybe(datasetPath("sales.ledger"), { observations: [] }),
  };
}

export function buildRollout(inputs) {
  const population = buildPopulation({ articles: inputs.articles, landings: inputs.landings, evidence: inputs.evidence, ledgerProducts: inputs.ledger.products });
  const candidates = inputs.strategy.developmentCandidates ?? [];
  const measurement = measureProducts({ rows: population.rows, ...inputs.measurementInputs });
  const matrix = buildMatrix({
    population,
    strategy: inputs.strategy,
    sources: { designs: inputs.designs, evidence: inputs.rolloutEvidence, guidance: inputs.guidance, candidates, measurement: measurement.products },
    hourlyYen: ASSUMED_HOURLY_YEN,
  });
  const candidateRows = evaluateCandidates({ candidates, evidence: inputs.rolloutEvidence });
  const baselineDiff = diffBaseline({ rows: population.rows, candidates });
  return {
    asOf: inputs.ledger.asOf,
    population,
    matrix,
    phases: summarizePhases(matrix),
    candidateRows,
    baselineDiff,
    measurement,
    failures: acceptanceFailures({ population, matrix, candidateRows, baselineDiff }),
  };
}
