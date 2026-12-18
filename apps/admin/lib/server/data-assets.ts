import "server-only";

import fs from "node:fs";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { type AssetRow, countPagesByKind, type PageKindRow, summarizePrefectureRankingWaves } from "../data-assets";
import { cached, readJson, statePath, TTL, wrap, type Wrapped } from "./state-io";

export interface DataAssetsSummary {
  assets: AssetRow[];
  pages: PageKindRow[];
}

/** 1 行ぶんを読む。読めなければ件数を null (未確認) にして理由を出す (0 件と区別する) */
function row(label: string, source: string, href: string | undefined, read: () => { count: number; note: string }): AssetRow {
  try {
    return { label, source, href, ...read() };
  } catch (error) {
    return { label, source, href, count: null, note: `読めない: ${error instanceof Error ? error.message : String(error)}` };
  }
}

/** 正本の欄に出す置き場。台帳の id から引く */
const dirOf = (id: string) => `${datasetDir(id)}/`;
const listDir = (id: string, pattern: RegExp) => fs.readdirSync(statePath(datasetDir(id))).filter((name) => pattern.test(name));

function readAssets(): AssetRow[] {
  return [
    row("指標の定義", dirOf("metrics.definitions"), undefined, () => ({
      count: listDir("metrics.definitions", /\.ts$/).length,
      note: "有効・無効を含むファイル数。公開中の数は下のページの表で読む",
    })),
    row("指標の候補 (社会・人口統計体系)", datasetPath("estat.expansion-queue"), "/data/expansion", () => {
      const queue = readJson<{ summary: { totalCandidates: number; byStatus: Record<string, number> } }>(datasetPath("estat.expansion-queue"));
      const { candidate = 0, generated = 0, published = 0 } = queue.summary.byStatus;
      return { count: queue.summary.totalCandidates, note: `候補 ${candidate.toLocaleString()}・定義を生成済み ${generated.toLocaleString()}・公開済み ${published.toLocaleString()}` };
    }),
    row("県内市区町村ランキングの対象指標", datasetPath("municipalities.prefecture-ranking"), undefined, () => {
      const waves = summarizePrefectureRankingWaves(readJson(datasetPath("municipalities.prefecture-ranking")));
      return { count: waves.released, note: `出すと決めた指標 × 47 県 = ${waves.pages.toLocaleString()} ページ。予定 ${waves.planned}・順番待ち ${waves.queued}` };
    }),
    row("統計調査", datasetPath("surveys.master"), undefined, () => {
      const surveys = readJson<Array<{ isActive?: boolean }>>(datasetPath("surveys.master"));
      return { count: surveys.length, note: `有効 ${surveys.filter((survey) => survey.isActive).length}。ページのある調査は下の表の「調査別ページ」` };
    }),
    row("国土数値情報の GIS データ", datasetPath("geo.ksj-datasets"), "/data/gis", () => {
      const raw = readJson<Record<string, { isRankingTarget?: boolean }> | { datasets: Record<string, { isRankingTarget?: boolean }> }>(datasetPath("geo.ksj-datasets"));
      const datasets = Object.values("datasets" in raw && typeof raw.datasets === "object" ? (raw.datasets as Record<string, { isRankingTarget?: boolean }>) : (raw as Record<string, { isRankingTarget?: boolean }>));
      return { count: datasets.length, note: `ランキングの対象にしているもの ${datasets.filter((dataset) => dataset.isRankingTarget).length}` };
    }),
    row("テーマの台帳", dirOf("themes.catalogs"), "/site/themes", () => ({ count: listDir("themes.catalogs", /\.json$/).length, note: "テーマページの指標・図・章の定義" })),
    row("分析記録", dirOf("business.analyses"), "/plan/reviews/analyses", () => ({
      count: fs.readdirSync(statePath(datasetDir("business.analyses"))).filter((name) => name.endsWith(".md")).length,
      note: "判断の根拠として残した調査",
    })),
  ];
}

function readPages(): PageKindRow[] {
  const dir = datasetDir("content.pages");
  const pages = fs.readdirSync(statePath(dir)).filter((name) => name.endsWith(".json")).flatMap((name) => {
    const doc = readJson<{ pages?: Array<{ kind?: string; published?: boolean }> }>(`${dir}/${name}`);
    return doc.pages ?? [];
  });
  return countPagesByKind(pages);
}

export function dataAssets(): Wrapped<DataAssetsSummary> {
  return cached("data-assets", TTL.weekly, () => wrap(() => ({ assets: readAssets(), pages: readPages() })));
}
