/**
 * URL ごとの検索の減り方を、重ならない 28 日どうしで比べる純関数 (読み込みは lib/server/search-decline.ts)。
 * 絞り込みは「どこを調べるか」を分けるための目安で、原因も改善の合否も決めない。
 * 記録に無いページは null のまま持ち、0 と混ぜない (GSC の記録は表示のあった URL しか載らず、載らない理由は区別できない)。
 */

import { isPrefectureAreaCode } from "@stats47/area/area-code";

export interface SearchRecord {
  clicks: number;
  impressions: number;
  /** 平均順位。記録が無ければ null */
  position: number | null;
}
export interface LandingRecord {
  sessions: number;
  pagesPerSession: number;
}
export interface Pair<T> {
  before: T | null;
  after: T | null;
}

export const DECLINE_FLAGS = {
  impressions: { label: "表示減", rule: "前の期間に 100 表示以上あり、2 割以上減った", next: "減った検索語と時期を、需要・登録・競合するページの順に確かめる" },
  position: { label: "順位低下", rule: "前の期間に 100 表示以上あり、平均順位が 2 以上下がった", next: "同じ検索語で自サイトの別ページへ移っていないかを確かめる" },
  ctr: { label: "CTR 低下", rule: "両方の期間に 100 表示以上あり、クリック率が 2 割以上下がった", next: "順位帯と検索語の構成をそろえてから、題と冒頭を見直す" },
  landing: { label: "着地後の失速", rule: "国内の着地が両方の期間に 30 訪問以上あり、1 訪問あたりのページ数が 2 割以上減った", next: "表の操作・関連リンクと、計測の変更を分けて確かめる" },
  unmeasured: { label: "計測不足", rule: "片方の期間の検索の記録が無い。0 とはみなさない", next: "公開日・転送・登録の記録で、比べられる期間かを確かめる" },
} as const;
export type DeclineFlag = keyof typeof DECLINE_FLAGS;
export const FLAG_KEYS = Object.keys(DECLINE_FLAGS) as DeclineFlag[];

const MIN_IMPRESSIONS = 100;
const MIN_SESSIONS = 30;
const DROP = 0.8;
const POSITION_DROP = 2;

export const ctrOf = (r: SearchRecord | null): number | null => (r && r.impressions > 0 ? r.clicks / r.impressions : null);

export function declineFlags(search: Pair<SearchRecord>, landing: Pair<LandingRecord>): DeclineFlag[] {
  const flags: DeclineFlag[] = [];
  const { before, after } = search;
  if (before && after) {
    if (before.impressions >= MIN_IMPRESSIONS) {
      if (after.impressions <= before.impressions * DROP) flags.push("impressions");
      if (before.position !== null && after.position !== null && after.position - before.position >= POSITION_DROP) flags.push("position");
    }
    const [a, b] = [ctrOf(before), ctrOf(after)];
    if (before.impressions >= MIN_IMPRESSIONS && after.impressions >= MIN_IMPRESSIONS && a !== null && b !== null && a > 0 && b <= a * DROP) flags.push("ctr");
  }
  if (landing.before && landing.after && landing.before.sessions >= MIN_SESSIONS && landing.after.sessions >= MIN_SESSIONS && landing.after.pagesPerSession <= landing.before.pagesPerSession * DROP) {
    flags.push("landing");
  }
  if (!before !== !after) flags.push("unmeasured");
  return flags;
}

/** 都道府県コード (5 桁)。県を持たない URL は null (全国) */
export function regionOfPath(path: string): string | null {
  return path.split("/").find(isPrefectureAreaCode) ?? null;
}

export interface DeclineRow {
  path: string;
  title: string;
  /** ページの種別 (掲載面) の表示名 */
  surface: string;
  region: string | null;
  /** 現在の公開ページの索引にあるか */
  published: boolean;
  search: Pair<SearchRecord>;
  landing: Pair<LandingRecord>;
  flags: DeclineFlag[];
  /** 後 − 前。どちらかの記録が無ければ null */
  clickDelta: number | null;
}

export type PageInfo = { title: string; surface: string; published: boolean };

export function buildDeclineRows(
  search: Pair<Map<string, SearchRecord>>,
  landing: Pair<Map<string, LandingRecord>>,
  infoOf: (path: string) => PageInfo,
): DeclineRow[] {
  const paths = new Set([...(search.before?.keys() ?? []), ...(search.after?.keys() ?? [])]);
  return [...paths].map((path) => {
    const s = { before: search.before?.get(path) ?? null, after: search.after?.get(path) ?? null };
    const l = { before: landing.before?.get(path) ?? null, after: landing.after?.get(path) ?? null };
    return { path, ...infoOf(path), region: regionOfPath(path), search: s, landing: l, flags: declineFlags(s, l), clickDelta: s.before && s.after ? s.after.clicks - s.before.clicks : null };
  });
}

/** 2 つの期間が重ならず、同じ長さで、前後の順になっているか。比べられないときは理由を返す */
export function comparableError(before: { periodStart: string; periodEnd: string; windowDays: number }, after: { periodStart: string; periodEnd: string; windowDays: number }): string | null {
  if (before.windowDays !== after.windowDays) return `日数が違う (${before.windowDays} 日と ${after.windowDays} 日)`;
  if (before.periodEnd >= after.periodStart) return `期間が重なる (${before.periodStart}〜${before.periodEnd} と ${after.periodStart}〜${after.periodEnd})`;
  return null;
}

// ---------------------------------------------------------------- 画面の状態 (URL の query)

export const DECLINE_SORTS = { impact: "クリックの減りが大きい順", due: "確認日が近い順", landing: "着地後の減りが大きい順" } as const;
export type DeclineSort = keyof typeof DECLINE_SORTS;

export interface DeclineState {
  before: string | null;
  after: string | null;
  flag: DeclineFlag | null;
  region: string | null;
  surface: string | null;
  q: string;
  sort: DeclineSort;
  page: number;
  /** 詳細を開いている URL のパス */
  url: string | null;
}

const WEEK = /^\d{4}-W\d{2}$/;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || null;

/** query から状態を戻す。知らない値は既定に戻し、画面を落とさない */
export function parseDeclineState(params: Record<string, string | string[] | undefined>): DeclineState {
  const week = (v: string | null) => (v && WEEK.test(v) ? v : null);
  const [flag, region, sort, url] = [one(params.flag), one(params.region), one(params.sort), one(params.url)];
  return {
    before: week(one(params.before)),
    after: week(one(params.after)),
    flag: flag && Object.hasOwn(DECLINE_FLAGS, flag) ? (flag as DeclineFlag) : null,
    region: region === "national" || (region && isPrefectureAreaCode(region)) ? region : null,
    surface: one(params.surface),
    q: one(params.q) ?? "",
    sort: sort && Object.hasOwn(DECLINE_SORTS, sort) ? (sort as DeclineSort) : "impact",
    page: Math.max(1, Math.floor(Number(one(params.p)) || 1)),
    url: url?.startsWith("/") && !url.startsWith("//") ? url : null,
  };
}

/** 今の期間・地域・絞り込みを保ったままのリンク。絞り込みを変えたらページ送りは先頭へ戻す */
export function declineHref(state: DeclineState, patch: Partial<DeclineState> = {}): string {
  const next = { ...state, ...patch };
  if (patch.page === undefined && Object.keys(patch).some((k) => k !== "url")) next.page = 1;
  const q = new URLSearchParams({ tab: "decline" });
  for (const [key, value] of [["before", next.before], ["after", next.after], ["flag", next.flag], ["region", next.region], ["surface", next.surface], ["q", next.q], ["sort", next.sort === "impact" ? null : next.sort], ["p", next.page > 1 ? String(next.page) : null], ["url", next.url]] as const) {
    if (value) q.set(key, value);
  }
  return `/site/page-audit?${q}`;
}

/** 確かめる日 (原票の期日) を持つ行の並べ替えに使う。日付の無い行は末尾 */
export function filterDecline(rows: DeclineRow[], state: Pick<DeclineState, "flag" | "region" | "surface" | "q">): DeclineRow[] {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    if (state.flag && !r.flags.includes(state.flag)) return false;
    if (state.region === "national" ? r.region !== null : state.region && r.region !== state.region) return false;
    if (state.surface && r.surface !== state.surface) return false;
    const hay = `${r.path} ${r.title}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

const landingLoss = (r: DeclineRow) => (r.landing.before && r.landing.after ? (r.landing.before.pagesPerSession - r.landing.after.pagesPerSession) * r.landing.after.sessions : -Infinity);

export function sortDecline(rows: DeclineRow[], sort: DeclineSort, dueOf: (row: DeclineRow) => string | null = () => null): DeclineRow[] {
  const impact = (a: DeclineRow, b: DeclineRow) => (a.clickDelta ?? Infinity) - (b.clickDelta ?? Infinity) || (b.search.before?.impressions ?? 0) - (a.search.before?.impressions ?? 0) || a.path.localeCompare(b.path);
  if (sort === "landing") return [...rows].sort((a, b) => landingLoss(b) - landingLoss(a) || impact(a, b));
  if (sort === "due") {
    const due = new Map(rows.map((r) => [r.path, dueOf(r) ?? "9999"]));
    return [...rows].sort((a, b) => due.get(a.path)!.localeCompare(due.get(b.path)!) || impact(a, b));
  }
  return [...rows].sort(impact);
}

// ---------------------------------------------------------------- 過去の判断と原票の逆引き

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** パスが別のパスの一部として当たらないようにする (/ranking/a と /ranking/a-b、全国版と県内版) */
export const pathPattern = (path: string) => new RegExp(`(?<![\\w/-])(?:https://stats47\\.jp)?${escape(path)}(?![\\w/-])`);

export interface RecordHit {
  /** 表の見出し → 値。本文で触れているだけなら空 */
  cells: Array<{ label: string; value: string }>;
}

const splitRow = (line: string) => line.split("|").slice(1, -1).map((c) => c.trim());

/** Markdown の記録から、その URL の表の行を見出し付きで取り出す。表に無く本文だけで触れていれば空の 1 件 */
export function findInRecord(markdown: string, path: string): RecordHit[] {
  const pattern = pathPattern(path);
  if (!pattern.test(markdown)) return [];
  const hits: RecordHit[] = [];
  let header: string[] = [];
  let previous = "";
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\|[\s:|-]+\|\s*$/.test(line)) header = splitRow(previous);
    else if (!line.startsWith("|")) header = [];
    else if (header.length && pattern.test(splitRow(line)[0] ?? "")) hits.push({ cells: splitRow(line).map((value, i) => ({ label: header[i] ?? "", value })) });
    previous = line;
  }
  return hits.length ? hits : [{ cells: [] }];
}

export interface CardLike {
  id: string | null;
  title: string;
  body: string;
  due: string | null;
}

/** 指標名から、台帳の文でも使われる短い呼び名を取る (「製造品出荷額等（総額）の市区町村ランキング」→「製造品出荷額」)。短すぎる名は使わない */
export function shortName(title: string): string | null {
  const name = title.replace(/^.{2,4}[都道府県]内の/, "").split(/[（(|｜:：]/)[0].replace(/の市区町村ランキング$/, "").replace(/等$/, "").trim();
  return name.length >= 5 ? name : null;
}

/** そのページに関係する原票。URL・指標キーで当たったものを先に、名前だけで当たったものを後に、期日の近い順に並べる */
export function relatedCards<T extends CardLike>(cards: readonly T[], path: string, title: string): Array<{ card: T; by: "url" | "name" }> {
  const last = path.split("/").filter((s) => !/^\d{5}$/.test(s)).at(-1) ?? "";
  const key = last.includes("-") ? new RegExp(`(?<![\\w-])${escape(last)}(?![\\w-])`) : null;
  const name = shortName(title);
  const hits: Array<{ card: T; by: "url" | "name" }> = [];
  for (const card of cards) {
    const text = `${card.title}\n${card.body}`;
    if (pathPattern(path).test(text) || key?.test(text)) hits.push({ card, by: "url" });
    else if (name && card.title.includes(name)) hits.push({ card, by: "name" });
  }
  return hits.sort((a, b) => (a.card.due ?? "9999").localeCompare(b.card.due ?? "9999") || a.by.localeCompare(b.by) * -1);
}

/** Markdown の印を外して 1 行で読む形にする。limit を超える分は省略する (全文は原票・記録の側で読む) */
export function plainText(markdown: string, limit = Infinity): string {
  const text = markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*|`/g, "").replace(/<br\s*\/?>/g, " ").trim();
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}
