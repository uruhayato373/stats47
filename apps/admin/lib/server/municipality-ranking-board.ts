import "server-only";

import { readdirSync } from "node:fs";
import { join } from "node:path";

import { resolvePeriods } from "@stats47/ops/metrics/periods.mjs";
import { summarizeWaves, waveWeeklySearch } from "@stats47/ops/ranking/municipality-prefecture-waves.mjs";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { buildMunicipalityRows, summarizeMunicipalityRows, type MunicipalityPage, type MunicipalityRow, type MunicipalitySummary } from "../municipality-ranking-board";
import { gscPages } from "./gsc-pages";
import { projectRoot } from "./project-root";
import { searchDecline, searchWeeks } from "./search-decline";
import { cached, fileExists, hasError, readCsv, readJson, TTL, wrap, type Wrapped } from "./state-io";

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
      const readPages = (pattern: RegExp) =>
        readdirSync(join(projectRoot(), pagesDir)).filter((name) => pattern.test(name)).sort().flatMap((name) => readJson<PagesFile>(`${pagesDir}/${name}`).pages);
      const pages = readPages(/^municipality-ranking-[a-z]\.json$/);
      const prefecturePublished = new Set(readPages(/^ranking-[a-z]\.json$/).filter((p) => p.published).map((p) => p.key));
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

type WaveLedger = { waves: Array<{ id: string; status: "planned" | "released"; decidedAt: string; releasedAt?: string; keys: string[] }>; queue: string[]; missingPrefectures: Array<{ prefectures: string[]; keys: string[] }> };
type PageRow = { page: string; clicks: number; impressions: number };

/** 県内版を出した時期ごとの、週別 (確定 7 日・全世界) の検索と判定日。束どうしは足さない */
export function prefectureWaveBoard() {
  return wrap(() =>
    cached("municipality-prefecture-waves", TTL.daily, () => {
      const ledger = readJson<WaveLedger>(datasetPath("municipalities.prefecture-ranking"));
      const all = searchWeeks();
      const read = (week: string, file: string) => (fileExists(`${datasetDir("gsc.snapshots")}/${week}/${file}`) ? (readCsv(`${datasetDir("gsc.snapshots")}/${week}/${file}`) as unknown as PageRow[]) : null);
      const weeks = all.slice(-6).map((week) => {
        const { periodStart, periodEnd } = resolvePeriods({ source: "gsc", week }).finalized7d;
        return { week, periodStart, periodEnd, rows: read(week, "pages-finalized7d.csv") };
      });
      const latest = all.at(-1) ?? null;
      const judged = summarizeWaves(ledger, { today: new Date().toISOString().slice(0, 10), week: latest, rows: (latest && read(latest, "pages.csv")) || [], commentaryDone: new Set<string>() });
      return waveWeeklySearch(ledger, weeks).map((wave) => ({ ...wave, judge: judged.waves.find((w) => w.id === wave.id) as { state: string; judgeOn?: string; next: string } | undefined }));
    }),
  );
}

/**
 * 学校の 2 指標 (教員1人当たりの小学生数・1校当たりの中学生数) の材料になる公開済みの市区町村ランキング。
 * 2 指標そのものの市区町村ランキングは作っていないので、検索の実績も無い。代わりの値として読まないよう、材料の名前で出す。
 */
export const SCHOOL_INDICATORS = [
  { label: "教員1人当たりの小学生数", key: "elementary-school-students-per-teacher", parts: ["elementary-school-children-count", "elementary-school-teachers"] },
  { label: "1校当たりの中学生数", key: "junior-high-school-students-per-school", parts: ["junior-high-school-students-count", "junior-high-school-count"] },
] as const;

export function schoolIndicatorSearch() {
  return wrap(() => {
    const data = searchDecline({ before: null, after: null });
    if (hasError(data)) throw new Error(data.error);
    const board = municipalityRankingBoard();
    if (hasError(board)) throw new Error(board.error);
    const row = (key: string) => {
      const href = `/municipalities/ranking/${key}`;
      const page = board.rows.find((r) => r.key === key);
      return { key, href, title: page?.title ?? key, published: page?.status === "published", search: data.rows.find((r) => r.path === href)?.search ?? { before: null, after: null } };
    };
    return { before: data.before.period, after: data.after.period, items: SCHOOL_INDICATORS.map((i) => ({ label: i.label, own: row(i.key), parts: i.parts.map(row) })) };
  });
}
