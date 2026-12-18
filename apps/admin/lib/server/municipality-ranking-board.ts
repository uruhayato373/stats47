import "server-only";

import { readdirSync } from "node:fs";
import { join } from "node:path";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { buildMunicipalityRows, summarizeMunicipalityRows, type MunicipalityPage, type MunicipalityRow, type MunicipalitySummary } from "../municipality-ranking-board";
import { gscPages } from "./gsc-pages";
import { projectRoot } from "./project-root";
import { cached, hasError, readJson, TTL, wrap, type Wrapped } from "./state-io";

export type MunicipalityBoard = {
  rows: MunicipalityRow[];
  summary: MunicipalitySummary;
  /** GSC の記録が読めなかったときの理由。該当の列と数値は「—」になる */
  gscError: string | null;
};

type PagesFile = { pages: Array<MunicipalityPage & { kind?: string }> };

/** 市区町村ランキングの管理画面の入力を、ページの索引・転送の台帳・解説の置き場・GSC から読む。GSC が読めなくても一覧は出す */
export function municipalityRankingBoard(): Wrapped<MunicipalityBoard> {
  return wrap(() =>
    cached("municipality-ranking-board", TTL.daily, () => {
      const pagesDir = datasetDir("content.pages");
      const pages = readJson<PagesFile>(`${pagesDir}/municipality-ranking.json`).pages;
      const prefecturePublished = new Set(readdirSync(join(projectRoot(), pagesDir)).filter((name) => /^ranking-[a-z]\.json$/.test(name)).flatMap((name) => readJson<PagesFile>(`${pagesDir}/${name}`).pages).filter((p) => p.published).map((p) => p.key));
      const redirected = new Set(readJson<{ redirects: Array<{ from: string }> }>(datasetPath("site.municipality-ranking-redirects")).redirects.map((r) => r.from));
      const aiContentKeys = new Set(
        readdirSync(join(projectRoot(), datasetDir("municipalities.ai-content")))
          .filter((f) => f.endsWith(".json"))
          .map((f) => f.slice(0, -".json".length)),
      );
      const gsc = gscPages();
      const rows = buildMunicipalityRows({
        pages,
        prefecturePublished,
        redirected,
        aiContentKeys,
        trafficOf: (href) => (hasError(gsc) ? undefined : gsc.byPath.get(href)),
      });
      return { rows, summary: summarizeMunicipalityRows(rows, !hasError(gsc)), gscError: hasError(gsc) ? gsc.error : null };
    }),
  );
}
