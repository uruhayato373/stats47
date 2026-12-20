import "server-only";

import path from "node:path";
import fs from "node:fs";
import { addDays, isoWeekOf, jstDateOf } from "@stats47/ops/metrics/periods.mjs";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { loadAll, type Post } from "./posts-store";
import { cached, fileExists, readCsv, readJson, statePath, TTL, wrap } from "./state-io";

// GA4 の sessionSource として確認できる名前だけ。ig_text_* 等は媒体を推測しない。
const channels = [
  { platform: "x", name: "X", sources: ["x", "t.co", "x.com", "twitter", "twitter.com", "mobile.twitter.com"] },
  { platform: "instagram", name: "Instagram", sources: ["ig", "instagram", "instagram.com", "l.instagram.com"] },
  { platform: "threads", name: "Threads", sources: ["threads", "threads.net", "threads.com"] },
  { platform: "tiktok", name: "TikTok", sources: ["tiktok", "tiktok.com", "www.tiktok.com"] },
];

interface Meta {
  source: string;
  status: string;
  countryFilter: string;
  windowDays: number;
  periodStart: string;
  periodEnd: string;
  rowCount: number;
}

function readDomestic(base: string) {
  const meta = readJson<Meta>(base + ".meta.json");
  const { periodStart, periodEnd } = meta;
  if (meta.source !== "ga4" || meta.status !== "ok" || meta.countryFilter !== "Japan" ||
      meta.windowDays !== 28 || addDays(periodStart, 27) !== periodEnd) {
    throw new Error(`${base} の国内28日間の計測条件を確認できません`);
  }
  const rows = readCsv(base + ".csv");
  if (meta.rowCount !== rows.length || rows.some((r) =>
    !r.sessionSource || ![r.sessions, r.engagedSessions, r.screenPageViews].every((n) => Number.isSafeInteger(n) && Number(n) >= 0))) {
    throw new Error(`${base} の行数または指標に欠損があります`);
  }
  return {periodStart,periodEnd,rows};
}

function readPeriod(base: string, posts: Post[]) {
  const {periodStart,periodEnd,rows}=readDomestic(base);
  const posted = posts.filter((p) => {
    if (p.status !== "posted" || p.deleted_at || !p.posted_at) return false;
    const date = jstDateOf(Date.parse(p.posted_at));
    return date >= periodStart && date <= periodEnd;
  });
  const media = channels.map(({ platform, name, sources }) => {
    const matches = rows.filter((r) => sources.includes(String(r.sessionSource).toLowerCase()));
    const total = (key: string) => matches.length ? matches.reduce((n, r) => n + Number(r[key]), 0) : null;
    return {
      name, posts: posted.filter((p) => p.platform === platform).length,
      sessions: total("sessions"), engaged: total("engagedSessions"), views: total("screenPageViews"),
      sources: [...new Set(matches.map((r) => r.sessionSource))],
    };
  });
  return { periodStart, periodEnd, media };
}

// 配信後に最新の28日窓が移動しても、判定時の保存分を参照する。
export function taggedAt(periodEnd: string) {
  const base = path.join(datasetDir("ga4.snapshots"), isoWeekOf(periodEnd), "sns-inbound");
  return readTagged(base, { periodStart: addDays(periodEnd, -27), periodEnd });
}

function readTagged(base: string, current: {periodStart: string; periodEnd: string}) {
  return wrap(() => {
    if (!fileExists(base + ".meta.json") && !fileExists(base + ".csv")) return null;
    const {periodStart, periodEnd, rows} = readDomestic(base);
    if (current.periodStart !== periodStart || current.periodEnd !== periodEnd)
      throw Error("SNSのリンク別集計の期間が一致しません");
    const seen = new Set<string>();
    return rows.map(r => {
      const source = String(r.sessionSource), campaign = String(r.sessionCampaignName), content = String(r.sessionManualAdContent);
      if (!["x", "instagram", "threads"].includes(source) || r.sessionMedium !== "social" ||
        ![r.sessionCampaignName,r.sessionManualAdContent].every(v => v != null && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(String(v))))
        throw Error("SNSのUTM項目を確認できません");
      const id = [source, campaign, content].join("/");
      if(seen.has(id)) throw Error("SNSのUTM組み合わせが重複しています");
      seen.add(id);
      return {source, campaign, content, sessions:Number(r.sessions), engaged:Number(r.engagedSessions), views:Number(r.screenPageViews)};
    }).sort((a,b) => b.views-a.views);
  });
}

/** 週次保存の28日窓。4つ前のファイルとは限らないので、日付が連続する窓だけ比較する。 */
export function snsReferrals() {
  return wrap(() => {
    const dir = datasetDir("ga4.snapshots");
    const files = fs.readdirSync(statePath(dir)).filter((w) => /^\d{4}-W\d{2}$/.test(w))
      .sort().reverse().map((w) => `${dir}/${w}/referral-sources`);
    const latest = files.find((base) => fileExists(base + ".meta.json") || fileExists(base + ".csv"));
    if (!latest) throw new Error("GA4 の流入元の記録がありません");
    const posts = loadAll();
    const current = readPeriod(latest, posts);
    const previousEnd = addDays(current.periodStart, -1);
    const previous = wrap(() => {
      const base = files.find((f) => fileExists(f + ".meta.json") && readJson<Meta>(f + ".meta.json").periodEnd === previousEnd);
      return base ? readPeriod(base, posts) : null;
    });
    const tagged = readTagged(path.join(path.dirname(latest), "sns-inbound"), current);
    return { current, previous, tagged };
  });
}

// 媒体ごとに直近の保存ファイルを探す。後日の再取得は同じ投稿の累積値なので足さない。
function latestMeasurements() {
  const dir = datasetDir("sns.metric-snapshots");
  const pending = new Map([["x", "X"], ["instagram", "Instagram"]]);
  const result: { name: string; date: string; rows: number; unlinked: number }[] = [];
  if (!fs.existsSync(statePath(dir))) return result;
  for (const date of fs.readdirSync(statePath(dir)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse()) {
    const file = `${dir}/${date}/metrics.csv`;
    if (!fileExists(file)) continue;
    const rows = readCsv(file);
    for (const [platform, name] of pending) {
      const selected = rows.filter((r) => r.platform === platform);
      if (selected.length === 0) continue;
      result.push({ name, date, rows: selected.length, unlinked: selected.filter((r) => !r.sns_post_id).length });
      pending.delete(platform);
    }
    if (!pending.size) break;
  }
  return result;
}

// 投稿が 0 件の週でも残る、Instagram のアカウントの記録 (認証と権限の証拠)。無ければ null
function latestInstagramAccount() {
  const dir = datasetDir("sns.metric-snapshots");
  if (!fs.existsSync(statePath(dir))) return null;
  type Account = { fetched_at: string; followers_count: number | null; media_count: number | null; permissions: Record<string, string> };
  const days = fs.readdirSync(statePath(dir)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse();
  const date = days.find((d) => fileExists(`${dir}/${d}/account.json`));
  const review = days.find((d) => fileExists(`${dir}/${d}/ig-review.json`));
  const local = date ? readJson<Account>(`${dir}/${date}/account.json`) : null;
  // 朝の確認が読んだGitHubの実測。ローカルの台帳に他作業の変更があっても古い値に戻さない。
  const remote = review ? readJson<{account?:Account}>(`${dir}/${review}/ig-review.json`).account : null;
  return remote && (!local || Date.parse(remote.fetched_at)>Date.parse(local.fetched_at)) ? remote : local;
}

export function snsContext() {
  return wrap(() => cached("sns-context", TTL.daily, () => {
    const { lanes } = readJson<{ lanes: { domain: string; aim: string; gate: string; notes: string[] }[] }>(
      datasetPath("business.domain-stances"),
    );
    const lane = lanes.find((l) => l.domain === "channel");
    return { lane, measurements: latestMeasurements(), instagramAccount: latestInstagramAccount() };
  }));
}
