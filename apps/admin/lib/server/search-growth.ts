import "server-only";

import { datasetDir } from "../../../../config/datasets.mjs";
import { countByArea, isStale, openCandidates, type CandidateArea, type CandidateRow, type RawCandidate } from "../search-growth";
import { cached, readJson, TTL, wrap, type Wrapped } from "./state-io";

export interface SearchGrowthBoard {
  generatedAt: string;
  week: string;
  /** 候補の作成日が古い (週次の CI が止まっている) */
  stale: boolean;
  /** 審査前と承認済みの候補。承認済みが先・点数の高い順 */
  rows: CandidateRow[];
  counts: Record<CandidateArea, number>;
}

/** 検索成長の候補 (毎週 CI が作り直す台帳) を読む。管理画面は読むだけで、承認は `npm run search-growth:approve` */
export function searchGrowth(): Wrapped<SearchGrowthBoard> {
  return wrap(() =>
    cached("search-growth", TTL.weekly, () => {
      const doc = readJson<{ generatedAt: string; week: string; candidates: RawCandidate[] }>(`${datasetDir("search-growth.state")}/candidates.json`);
      const rows = openCandidates(doc.candidates);
      return { generatedAt: doc.generatedAt, week: doc.week, stale: isStale(doc.generatedAt), rows, counts: countByArea(rows) };
    }),
  );
}

/** 1 つの種類 (ブログ・ランキング・テーマ) の候補を上から limit 件 */
export function candidatesOf(board: SearchGrowthBoard, area: CandidateArea, limit: number): CandidateRow[] {
  return board.rows.filter((r) => r.area === area).slice(0, limit);
}
