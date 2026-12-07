import "server-only";

import fs from "node:fs";
import path from "node:path";

import { datasetDir } from "../../../../config/datasets.mjs";
import { summarizeCirculation, weakCirculation, type AuditArticle, type CirculationRow, type CirculationSummary } from "../note-circulation";
import { projectRoot } from "./project-root";
import { cached, readCsv, readJson, TTL, wrap, type Wrapped } from "./state-io";

/** GA4 の流入元。note.com (リンクから) と note (UTM 付きのリンクから) の両方が note からの訪問 */
const NOTE_SOURCES = new Set(["note.com", "note"]);

export interface NoteCirculation {
  summary: CirculationSummary;
  rows: CirculationRow[];
  /** 回遊監査の日付・note の閲覧数の期間・GA4 の週 (どの記録から出した数字かを画面に書く) */
  auditDate: string;
  notePeriod: string;
  /** note の閲覧数を取得できなかった記事の数 (0 でなければ合計は少なめに出る) */
  noteMissing: number;
  ga4Week: string | null;
  ga4Period: string | null;
}

function latest(dir: string, pattern: RegExp): string | undefined {
  return fs.readdirSync(path.join(projectRoot(), dir)).filter((f) => pattern.test(f)).sort().at(-1);
}

/** note からサイトへ来たセッション (GA4 の週次の記録の最新。国内だけ・期間は記録の meta に従う) */
function noteReferral(): { week: string; period: string | null; sessions: number; views: number } | null {
  const dir = datasetDir("ga4.snapshots");
  const week = fs
    .readdirSync(path.join(projectRoot(), dir))
    .filter((w) => /^\d{4}-W\d{2}$/.test(w) && fs.existsSync(path.join(projectRoot(), dir, w, "referral-sources.csv")))
    .sort()
    .at(-1);
  if (!week) return null;
  const rows = readCsv(`${dir}/${week}/referral-sources.csv`).filter((r) => NOTE_SOURCES.has(String(r.sessionSource)));
  if (rows.length === 0) return null;
  const metaFile = `${dir}/${week}/referral-sources.meta.json`;
  const meta = fs.existsSync(path.join(projectRoot(), metaFile)) ? readJson<{ periodStart?: string; periodEnd?: string }>(metaFile) : null;
  return {
    week,
    period: meta?.periodStart && meta?.periodEnd ? `${meta.periodStart}〜${meta.periodEnd}` : null,
    sessions: rows.reduce((n, r) => n + (Number(r.sessions) || 0), 0),
    views: rows.reduce((n, r) => n + (Number(r.screenPageViews) || 0), 0),
  };
}

/** note の画面の「サイトへの送客」と「導線が弱い記事」を、既存の回遊監査と閲覧数の記録から読む (新しい監査は作らない) */
export function noteCirculation(): Wrapped<NoteCirculation> {
  return wrap(() =>
    cached("note-circulation", TTL.daily, () => {
      const evidenceDir = datasetDir("note.operation-evidence");
      const auditFile = latest(evidenceDir, /^note-circulation-audit-\d{4}-\d{2}-\d{2}\.json$/);
      if (!auditFile) throw new Error(`${evidenceDir} に回遊監査の記録が無い`);
      const audit = readJson<{ articles: AuditArticle[] }>(`${evidenceDir}/${auditFile}`);
      const dashboard = readJson<{ period: { display: string }; coverage?: { missingFromDashboard?: string[] }; articles: Array<{ noteId: string; pageViews: number | null }> }>(`${datasetDir("note.dashboard")}/latest.json`);
      if (dashboard.articles.length === 0) throw new Error("note の閲覧数の記録に記事が 1 本も無い");
      // 閲覧数が取れていない記事は Map に入れない (0 と区別する)
      const views = new Map(dashboard.articles.flatMap((a) => (a.pageViews == null ? [] : [[a.noteId, a.pageViews] as const])));
      const rows = weakCirculation(audit.articles, (k) => views.get(k));
      const referral = noteReferral();
      const noteViews = dashboard.articles.reduce((sum, a) => sum + (a.pageViews ?? 0), 0);
      return {
        summary: summarizeCirculation(rows, noteViews, referral),
        rows,
        auditDate: auditFile.slice("note-circulation-audit-".length, -".json".length),
        notePeriod: dashboard.period.display,
        noteMissing: (dashboard.coverage?.missingFromDashboard?.length ?? 0) + dashboard.articles.filter((a) => a.pageViews == null).length,
        ga4Week: referral?.week ?? null,
        ga4Period: referral?.period ?? null,
      };
    }),
  );
}
