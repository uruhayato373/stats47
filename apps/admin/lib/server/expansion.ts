import fs from "node:fs";
import { hrefFor } from "@stats47/data-configs/content/href";
import { resolveProvenanceByParams } from "@stats47/data-configs/provenance";
import { completeWindow, currentCheck, verifiedProposal } from "@stats47/ops/estat/expansion-tracking.mjs";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { SITE } from "./project-root";
import { fileExists, readCsv, readJson, statePath } from "./state-io";

type Traffic = { clicks: number; impressions: number };
type Entry = {
  id: string; title: string; key: string | null; cityMetricKey: string | null;
  status: string; fine: boolean; levelGap: boolean; priority: number; unit: string | null;
  statsDataId: string; cdCat01: string; trackedSince?: string; gsc: (Traffic & { week: string }) | null;
};
type Check = {
  year: string | null; testedYear?: string | null; issues: string[]; cityKey: string | null; cityTable?: string;
  surveys: string[]; extension?: { added: number; numeric: number; status: string };
};
type Audit = { checkedAt: string; manifests: Record<string, string>; checks: Record<string, Check> };
type Page = { title: string; href: string; published: boolean; rankingKeys?: string[] };

export const groups = {
  ready: "県版追加・検証通過", years: "県版追加・年の差", hold: "県版追加・要確認",
  pilot: "作成・公開済み", fresh: "新規", fine: "細分", stale: "再検査",
};

export function classify(entry: Pick<Entry, "status" | "levelGap" | "fine" | "cityMetricKey">, check?: Check, current = false): keyof typeof groups {
  if (entry.status !== "candidate") return "pilot";
  if (!current || !check || check.cityKey !== entry.cityMetricKey) return "stale";
  if (!entry.levelGap) return entry.fine ? "fine" : "fresh";
  if (check.extension) return "years";
  return verifiedProposal(check) ? "ready" : "hold";
}

function searchTraffic() {
  const dir = datasetDir("gsc.snapshots");
  const pages = new Map<string, Traffic>();
  const week = fs.readdirSync(statePath(dir)).filter(s => /^\d{4}-W\d{2}$/.test(s) && fileExists(`${dir}/${s}/pages.csv`)).sort().at(-1);
  const path = `${dir}/${week}`;
  if (!week || !fileExists(path + "/summary.json")) return { pages };
  const { rolling28d: period } = readJson<{ rolling28d: { periodStart: string; periodEnd: string } }>(path + "/summary.json");
  if (!completeWindow(period, 28)) return { pages };
  for (const row of readCsv(path + "/pages.csv")) {
    const { clicks, impressions } = row;
    if (typeof clicks === "number" && typeof impressions === "number") {
      pages.set(String(row.page).replace(/\/$/, ""), { clicks, impressions });
    }
  }
  return { week, period, pages };
}

export function expansionSummary() {
  const { queue } = readJson<{ queue: Entry[] }>(datasetPath("estat.expansion-queue"));
  const audit = readJson<Audit>(datasetPath("estat.expansion-audit"));
  const { tables } = readJson<{ tables: { statsDataId: string; manifestSha256: string }[] }>(datasetPath("estat.table-snapshots"));
  const hashes = new Map(tables.map(t => [t.statsDataId, t.manifestSha256]));
  const surveys = new Map(readJson<{ id: string; name: string }[]>(datasetPath("surveys.master")).map(s => [s.id, s.name]));
  const pagesDir = datasetDir("content.pages");
  const pages = (kind: string) => readJson<{ pages: Page[] }>(pagesDir + "/" + kind + ".json").pages.filter(p => p.published);
  // 記事と市区町村ランキングの索引は、キーの頭文字ごとに分かれている
  const shardedPages = (kind: string) => fs.readdirSync(statePath(pagesDir)).filter(f => new RegExp(`^${kind}-[a-z0-9]\\.json$`).test(f)).flatMap(f => pages(f.slice(0, -".json".length)));
  const blogPages = shardedPages("blog");
  const cityPages = new Set(shardedPages("municipality-ranking").map(p => p.href));
  const related = new Map<string, Page[]>();
  for (const p of [...pages("municipality-theme"), ...pages("theme"), ...blogPages]) {
    for (const key of new Set(p.rankingKeys)) {
      if (!related.has(key)) related.set(key, []);
      related.get(key)!.push(p);
    }
  }
  const { week, period, pages: traffic } = searchTraffic();
  const seen = new Set<string>();
  const rows = queue.map(e => {
    if (seen.has(e.id)) throw new Error("候補IDの重複 " + e.id);
    seen.add(e.id);
    const inspected = currentCheck(e, audit, hashes) as Check | undefined;
    const group = classify(e, inspected, !!inspected);
    const check = group === "pilot" ? undefined : inspected;
    const key = e.cityMetricKey ?? e.key;
    const href = key && hrefFor("municipality-ranking", { rankingKey: key });
    const city = href && cityPages.has(href) ? SITE + href : null;
    const pref = e.key && ["published", "measured"].includes(e.status) ? SITE + hrefFor("ranking", { rankingKey: e.key }) : null;
    const ids = check?.surveys ?? resolveProvenanceByParams(e.statsDataId, e.cdCat01)
      .map(s => s.id).filter(id => surveys.has(id));
    const sources = ids.map(id => ({ id, name: surveys.get(id) ?? id, url: SITE + hrefFor("survey", { surveyKey: id }) }));
    const links = (key && related.get(key) || []).map(p => ({ title: p.title, url: SITE + p.href }));
    const measured = week && period && e.gsc?.week === week ? e.gsc : null;
    const demand = city ? traffic.get(city) : undefined;
    const search = [e.id, e.title, key, ...sources.flatMap(s => [s.name, s.id]), ...check?.issues ?? [], ...links.map(p => p.title)].join(" ").toLowerCase();
    return { ...e, group, check, city, pref, sources, links, measured, demand, search };
  });
  rows.sort((a, b) => (b.demand?.clicks ?? -1) - (a.demand?.clicks ?? -1)
    || (b.demand?.impressions ?? -1) - (a.demand?.impressions ?? -1) || b.priority - a.priority);
  return { rows, week, period, checkedAt: audit.checkedAt };
}
