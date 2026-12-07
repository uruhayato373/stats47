import "server-only";

import fs from "node:fs";
import path from "node:path";

import { datasetDir } from "../../../../config/datasets.mjs";
import { summarizeCirculation, weakCirculation, type AuditArticle, type CirculationRow, type CirculationSummary } from "../note-circulation";
import { projectRoot } from "./project-root";
import { cached, readCsv, readJson, TTL, wrap, type Wrapped } from "./state-io";

const NOTE_SOURCE = "note.com";

export interface NoteCirculation {
  summary: CirculationSummary;
  rows: CirculationRow[];
  /** 回遊監査の日付・note の閲覧数の期間・GA4 の週 (どの記録から出した数字かを画面に書く) */
  auditDate: string;
  notePeriod: string;
  ga4Week: string | null;
}

function latest(dir: string, pattern: RegExp): string | undefined {
  return fs.readdirSync(path.join(projectRoot(), dir)).filter((f) => pattern.test(f)).sort().at(-1);
}

/** note.com からサイトへ来たセッション (GA4 の週次の記録の最新。直近 28 日) */
function noteReferral(): { week: string; sessions: number; views: number } | null {
  const dir = datasetDir("ga4.snapshots");
  const week = fs
    .readdirSync(path.join(projectRoot(), dir))
    .filter((w) => /^\d{4}-W\d{2}$/.test(w) && fs.existsSync(path.join(projectRoot(), dir, w, "referral-sources.csv")))
    .sort()
    .at(-1);
  if (!week) return null;
  const row = readCsv(`${dir}/${week}/referral-sources.csv`).find((r) => r.sessionSource === NOTE_SOURCE);
  return row ? { week, sessions: Number(row.sessions) || 0, views: Number(row.screenPageViews) || 0 } : null;
}

/** note の画面の「サイトへの送客」と「導線が弱い記事」を、既存の回遊監査と閲覧数の記録から読む (新しい監査は作らない) */
export function noteCirculation(): Wrapped<NoteCirculation> {
  return wrap(() =>
    cached("note-circulation", TTL.daily, () => {
      const evidenceDir = datasetDir("note.operation-evidence");
      const auditFile = latest(evidenceDir, /^note-circulation-audit-\d{4}-\d{2}-\d{2}\.json$/);
      if (!auditFile) throw new Error(`${evidenceDir} に回遊監査の記録が無い`);
      const audit = readJson<{ articles: AuditArticle[] }>(`${evidenceDir}/${auditFile}`);
      const dashboard = readJson<{ period: { display: string }; articles: Array<{ noteId: string; pageViews: number | null }> }>(`${datasetDir("note.dashboard")}/latest.json`);
      const views = new Map(dashboard.articles.map((a) => [a.noteId, a.pageViews ?? 0]));
      const rows = weakCirculation(audit.articles, (k) => views.get(k));
      const referral = noteReferral();
      const noteViews = dashboard.articles.reduce((sum, a) => sum + (a.pageViews ?? 0), 0);
      return {
        summary: summarizeCirculation(rows, noteViews, referral),
        rows,
        auditDate: auditFile.slice("note-circulation-audit-".length, -".json".length),
        notePeriod: dashboard.period.display,
        ga4Week: referral?.week ?? null,
      };
    }),
  );
}
