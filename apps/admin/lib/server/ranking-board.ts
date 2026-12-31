import "server-only";

import { readdirSync } from "node:fs";
import { join } from "node:path";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { buildRankingRows, type UrlHistory, remediationRows, summarizeRankings, type AiEntry, type RankingRowData, type RankingSummary, type RemediationRow } from "../ranking-board";
import { gscPages } from "./gsc-pages";
import { projectRoot } from "./project-root";
import { metricRows } from "./reference-metrics";
import { cached, hasError, readJson, TTL, wrap, type Wrapped } from "./state-io";

/** 是正待ちの一覧に出す件数 */
const REMEDIATION_LIMIT = 20;

export type RankingBoard = {
  /** 公開・未公開の全ランキング (配線の多い順) */
  rows: RankingRowData[];
  summary: RankingSummary;
  /** AI 解説の是正待ちの上位 (表示回数の多い順)。キューが読めなかったときは空 */
  remediation: RemediationRow[];
  /** 一部の記録だけ読めなかったときの理由。該当の列と数値は「—」になる */
  gscError: string | null;
  aiError: string | null;
};

/** ランキング管理画面の入力を台帳・GSC・是正キューから読む。GSC と是正キューが読めなくても、一覧は出す */
export function rankingBoard(): Wrapped<RankingBoard> {
  return wrap(() =>
    cached("ranking-board", TTL.daily, () => {
      const metrics = metricRows({ includeUnpublished: true });
      if (hasError(metrics)) throw new Error(metrics.error);

      const gsc = gscPages();
      const queue = wrap(() => readJson<{ entries: AiEntry[] }>(`${datasetDir("ai-content.remediation")}/remediation-queue.json`).entries);
      const entries = hasError(queue) ? null : queue;
      const aiByKey = new Map((entries ?? []).map((e) => [e.rankingKey, e]));

      const history: UrlHistory = {
        redirected: new Set(readJson<{ redirects: Array<{ from: string }> }>(datasetPath("site.ranking-redirects")).redirects.map((r) => r.from)),
        gone: new Set(readJson<{ keys: Array<{ key: string }> }>(datasetPath("site.gone-ranking-keys")).keys.map((k) => k.key)),
        municipalityKeys: new Set(readdirSync(join(projectRoot(), datasetDir("content.pages"))).filter((name) => /^municipality-ranking-[a-z]\.json$/.test(name)).flatMap((name) => readJson<{ pages: Array<{ key: string }> }>(`${datasetDir("content.pages")}/${name}`).pages).map((p) => p.key)),
      };
      const rows = buildRankingRows(metrics, (href) => (hasError(gsc) ? undefined : gsc.byPath.get(href)), (key) => aiByKey.get(key), history);
      const titleByKey = new Map(rows.map((r) => [r.key, r.title]));
      return {
        rows,
        summary: summarizeRankings(rows, entries, !hasError(gsc)),
        remediation: remediationRows(entries ?? [], (key) => titleByKey.get(key), REMEDIATION_LIMIT),
        gscError: hasError(gsc) ? gsc.error : null,
        aiError: hasError(queue) ? queue.error : null,
      };
    }),
  );
}
