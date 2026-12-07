import "server-only";

import { datasetDir } from "../../../../config/datasets.mjs";
import { buildRankingRows, summarizeRankings, type AiEntry, type RankingRowData, type RankingSummary } from "../ranking-board";
import { gscPages } from "./gsc-pages";
import { metricRows } from "./reference-metrics";
import { cached, hasError, readJson, TTL, wrap, type Wrapped } from "./state-io";

export type RankingBoard = {
  /** 公開・未公開の全ランキング (配線の多い順) */
  rows: RankingRowData[];
  summary: RankingSummary;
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

      const rows = buildRankingRows(metrics, (href) => (hasError(gsc) ? undefined : gsc.byPath.get(href)), (key) => aiByKey.get(key));
      return {
        rows,
        summary: summarizeRankings(rows, entries, !hasError(gsc)),
        gscError: hasError(gsc) ? gsc.error : null,
        aiError: hasError(queue) ? queue.error : null,
      };
    }),
  );
}
