import "server-only";

import fs from "node:fs";
import path from "node:path";

import { datasetDir } from "../../../../config/datasets.mjs";
import { isSafeFileName, parseAnalysis, type AnalysisRecord, type PlaceSource } from "../analyses";

import { projectRoot } from "./project-root";
import { todoBoard } from "./todo";

/** 分析記録の一覧。置き場 (台帳 business.analyses) 直下の .md だけを読む。ファイルを足せば手更新なしで現れる */
export function listAnalyses(): { records: AnalysisRecord[]; error?: string } {
  const dir = path.join(projectRoot(), datasetDir("business.analyses"));
  try {
    const records = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".md") && isSafeFileName(e.name))
      .map((e) => parseAnalysis(e.name, fs.readFileSync(path.join(dir, e.name), "utf8")));
    return { records };
  } catch (e) {
    return { records: [], error: `${dir} を読めません: ${e instanceof Error ? e.message : String(e)}` };
  }
}

/** 原票の所在の元データ。既存の台帳パーサ (todoBoard) の結果をそのまま使い、別のパーサは持たない */
export function taskPlaceSource(): PlaceSource {
  const b = todoBoard();
  if (b.error) return { error: b.error, places: [] };
  const places: PlaceSource["places"] = [];
  for (const c of b.items) {
    if (c.id) places.push({ id: c.id, place: { layer: c.layer, layerLabel: c.layerLabel, path: c.path, line: c.line } });
  }
  const imp = b.layers.find((l) => l.id === "improvements");
  for (const r of b.improvements) {
    places.push({ id: r.id, place: { layer: "improvements", layerLabel: imp?.label ?? "improvements", path: imp?.rel ?? ".claude/todo/improvements.md", line: r.line } });
  }
  return { places };
}
