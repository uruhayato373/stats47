import "server-only";

import fs from "node:fs";
import path from "node:path";

import { pathOfUrl } from "@stats47/ops/issues/issue-graph-core.mjs";

import { datasetDir } from "../../../../config/datasets.mjs";
import { projectRoot } from "./project-root";
import { cached, readCsv, TTL, wrap, type Wrapped } from "./state-io";

/** 合計する週数。処置の案 (build-type-fit-review.mjs) と同じ直近 4 週 */
const WEEKS = 4;

export interface PageTraffic {
  clicks: number;
  impressions: number;
}

export interface GscPages {
  /** 合計した週 (古い順)。記録が無い週は入らない */
  weeks: string[];
  /** サイトのパス (/blog/<slug> など) → 直近 4 週の合計 */
  byPath: Map<string, PageTraffic>;
}

/**
 * GSC の週次の記録 (data/gsc/snapshots/<週>/pages.csv) を、ページのパスごとのクリックと表示回数にする。
 * ブログ・ランキングの管理画面が同じ窓の数字を出すための共通の読み込み口。記録に無いページは Map に入らない
 * (0 と区別する。呼び出し側は「記録なし」として扱う)。
 */
export function gscPages(): Wrapped<GscPages> {
  return wrap(() =>
    cached("gsc-pages", TTL.weekly, () => {
      const dir = datasetDir("gsc.snapshots");
      const weeks = fs
        .readdirSync(path.join(projectRoot(), dir))
        .filter((w) => /^\d{4}-W\d{2}$/.test(w))
        .sort()
        .slice(-WEEKS)
        .filter((w) => fs.existsSync(path.join(projectRoot(), dir, w, "pages.csv")));
      const byPath = new Map<string, PageTraffic>();
      for (const week of weeks) {
        for (const row of readCsv(`${dir}/${week}/pages.csv`)) {
          const p = pathOfUrl(String(row.page ?? row.url ?? ""));
          if (!p) continue;
          const t = byPath.get(p) ?? { clicks: 0, impressions: 0 };
          t.clicks += Number(row.clicks) || 0;
          t.impressions += Number(row.impressions) || 0;
          byPath.set(p, t);
        }
      }
      return { weeks, byPath };
    }),
  );
}
