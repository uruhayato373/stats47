import "server-only";

import { readdirSync } from "node:fs";
import { addDays, isoWeekOf, isoWeekRange } from "@stats47/ops/metrics/periods.mjs";
import type { UiFinding } from "@stats47/ops/page-quality/lib/ui-findings.ts";
import { CONTENT_GROUPS, resolvePageContext } from "../../../web/src/lib/analytics/page-context";
import { datasetDir } from "../../../../config/datasets.mjs";
import { fileExists, hasError, readCsv, readJson, statePath, wrap } from "./state-io";

export const statuses = {
  pending: "未対応",
  owner: "担当者判断",
  fixed: "本番確認待ち",
  verified: "修正後に非検出",
  absent: "非検出・修正不明",
  "by-design": "仕様として維持",
  unknown: "状態不明",
};

export function findingStatus(f: UiFinding): keyof typeof statuses {
  if (f.status === "done") {
    if (f.resolved_by === "weekly-audit" && f.fixed_at) return "verified";
    return "absent";
  }
  return Object.hasOwn(statuses, f.status) ? f.status : "unknown";
}

export function readUiQueue() {
  return wrap(() => {
    const { findings, auditAt } = readJson<{ findings: UiFinding[]; auditAt: string }>(
      `${datasetDir("page-quality.findings")}/ui-findings-queue.json`
    );
    const counts = new Map<string, number>();
    const rows = findings.map((f) => {
      const status = findingStatus(f);
      counts.set(status, (counts.get(status) ?? 0) + 1);
      return { ...f, status, reason: f.metric_key ?? (f.source === "agent" ? "visual" : "other") };
    });
    return { auditAt, rows, counts };
  });
}

export function weeklyAudit() {
  return wrap(() => {
    const rows = readCsv(`${datasetDir("page-quality.metrics")}/weekly-summary.csv`);
    const date = rows
      .map((r) => r.date)
      .sort()
      .at(-1);
    return { date, rows: rows.filter((r) => r.date === date) };
  });
}

type CsvRow = ReturnType<typeof readCsv>[number];
type Report = {
  status: string;
  periodStart: string;
  periodEnd: string;
  windowDays: number;
  rowCount: number;
  source: string;
  countryFilter?: string;
  currencyCode?: string;
  isFinalized?: boolean;
};

const ads = datasetDir("adsense.reports");
const snapshots = datasetDir("adsense.snapshots");
const ga4 = datasetDir("ga4.snapshots");

function optional<T>(read: () => T) {
  const result = wrap(read);
  return hasError(result) ? null : result;
}

function validCount(n: unknown): n is number {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
}

function adMetrics(rows: CsvRow[]) {
  if (rows.length !== 1) return null;
  const { page_views: pv, earnings: yen } = rows[0];
  return validCount(pv) && typeof yen === "number" && Number.isFinite(yen) ? { pv, yen } : null;
}

// 端末・表示形式・掲載位置が一致するものだけで率を作る。行が無い場合はゼロにしない。
export function relatedCards(rows:CsvRow[],start:string,end:string,group:string) {
  const pairs=new Map<string,{shown:number|null;clicks:number|null}>();
  const from=start.replaceAll("-",""), to=end.replaceAll("-","");
  for(const r of rows){
    const day=String(r.date);
    if (!/^\d{8}$/.test(day) || day<from || day>to || !validCount(r.eventCount) ||
        !r.nav_surface || !r.deviceCategory || !String(r.card_variant).startsWith("related-articles-") ||
        !["nav_impression","nav_click"].includes(String(r.eventName)) || typeof r.pagePath!=="string") return null;
    if(group && resolvePageContext(r.pagePath).content_group!==group) continue;
    const key=[r.nav_surface,r.card_variant,r.deviceCategory].join(" / ");
    const totals=pairs.get(key)??{shown:null,clicks:null};
    const field=r.eventName==="nav_click"?"clicks":"shown";
    totals[field]=(totals[field]??0)+r.eventCount;
    pairs.set(key,totals);
  }
  return [...pairs].map(([key,r])=>({key,...r,rate:r.shown && r.clicks!=null?100*r.clicks/r.shown:null}));
}

type Operation = "theme-navigation" | "interactions" | "internal-transitions" | "content-group";
function operationRows(name: Operation | "related-articles", start:string,end:string){
  const base = `${ga4}/${isoWeekOf(end)}/${name}`;
  return optional(() => {
    const meta = readJson<Report>(`${base}.meta.json`);
    if (meta.source !== "ga4" || meta.countryFilter !== "Japan" || meta.status !== "ok" ||
      meta.periodStart !== start || meta.periodEnd !== end || meta.windowDays !== 28) return null;
    const rows = readCsv(`${base}.csv`);
    return rows.length && rows.length===meta.rowCount ? rows : null;
  });
}

function interactionReport(
  name: Operation,
  start: string,
  end: string,
  group = ""
) {
  return optional(() => {
    const rows=operationRows(name,start,end);
    if(!rows) return null;
    const key = name === "interactions" || name === "theme-navigation" ? "eventCount" : name === "internal-transitions" ? "pageViews" : "screenPageViews";
    if (!rows.every((r) => validCount(r[key]))) return null;
    if (name === "theme-navigation") {
      const switches = rows.filter((row) => row.nav_surface === "theme_kpi_switcher" && typeof row.pagePath === "string"
        && (!group || resolvePageContext(row.pagePath).content_group === group));
      return switches.length ? { rows: switches, count: switches.reduce((sum, row) => sum + Number(row.eventCount), 0) } : null;
    }
    const matched = group ? rows.filter((r) => r.contentGroup === group) : rows;
    if (!matched.length) return null;
    return { rows: matched, count: matched.reduce((sum, row) => sum + Number(row[key]), 0) };
  });
}

// 公開週は新旧が混じるため除外。計測は日〜土で、保存キーは翌日の属する ISO 週。
export function comparisonEnds(release: string, latest: string, followUp = false) {
  if (!release) return { before: addDays(latest, -28), after: latest };
  if (!/^20\d\d-\d\d-\d\d$/.test(release) || addDays(release, 0) !== release) throw new Error("公開日を確認してください。");
  const sunday = addDays(release, -new Date(release).getUTCDay());
  return { before: addDays(sunday, -1), after: addDays(sunday, followUp ? 62 : 34) };
}

export function auditImpact(release: string, platform: string, group = "", followUp = false) {
  return wrap(() => {
    if (group && !CONTENT_GROUPS.some((key) => key === group)) throw new Error("画面の種類を確認してください。");
    const history = optional(() => readCsv(`${ads}/history.csv`)) ?? [];
    const devices = optional(() => readCsv(`${ads}/history-devices.csv`)) ?? [];
    const platforms = [...new Set(devices.map((r) => String(r.platform)).filter(Boolean))].sort();
    if (platform && !platforms.includes(platform)) throw new Error("端末別の記録を確認してください。");
    const weeks = [snapshots, ga4].flatMap((dir) => (fileExists(dir) ? readdirSync(statePath(dir)) : []));
    const latest = weeks
      .filter((w) => /^20\d\d-W\d\d$/.test(w))
      .sort()
      .at(-1);
    if (!latest) throw new Error("週次計測の記録がありません。");
    const ends = comparisonEnds(release, addDays(isoWeekRange(latest).sunday, -1), followUp);

    function period(end: string) {
      const start = addDays(end, -27);
      const weekly = Array.from({ length: 4 }, (_, index) => {
        const from = addDays(start, index * 7);
        const to = addDays(from, 6);
        const week = isoWeekOf(to);
        const meta = optional(
          () =>
            readJson<{ jobs: Record<string, Report> }>(`${snapshots}/${week}/manifest.json`).jobs[
              platform ? "devices" : "overview"
            ]
        );
        const rows = (platform ? devices : history).filter((r) => r.week === week);
        const complete =
          meta?.source === "adsense-management-api-v2" &&
          meta.status === "complete" &&
          meta.isFinalized === true &&
          meta.currencyCode === "JPY" &&
          meta.periodStart === from &&
          meta.periodEnd === to &&
          meta.windowDays === 7 &&
          meta.rowCount === rows.length;
        const values = complete ? adMetrics(rows.filter((r) => !platform || r.platform === platform)) : null;
        return { week, from, to, values };
      });
      const measured = weekly.flatMap((w) => (w.values ? [w.values] : []));
      const totals = measured.length === 4 ? measured.reduce((s, m) => ({ pv: s.pv + m.pv, yen: s.yen + m.yen })) : null;
      const related=operationRows("related-articles",start,end);
      const interactions = interactionReport("interactions", start, end, group);
      const navigation = group ? null : interactionReport("internal-transitions", start, end);
      const detailRows = interactions?.rows.filter((row) => row.ui_action === "detail_open");
      const opens = detailRows?.length ? detailRows.reduce((sum, row) => sum + Number(row.eventCount), 0) : null;
      const metricSwitches = interactionReport("theme-navigation", start, end, group)?.count;
      const pv = interactionReport("content-group", start, end, group)?.count;
      return {
        start,
        end,
        weekly,
        totals,
        pv,
        actions: interactions?.count,
        transitions: navigation?.count,
        actionsPer1000: pv && interactions ? (1000 * interactions.count) / pv : null,
        cards: related ? relatedCards(related,start,end,group):null,
        actionRows: interactions?.rows ?? [],
        metricSwitches,
        switchesPer1000: pv && metricSwitches != null ? (1000 * metricSwitches) / pv : null,
        opensPer1000: pv && opens != null ? (1000 * opens) / pv : null,
      };
    }

    return { platforms, before: period(ends.before), after: period(ends.after) };
  });
}
