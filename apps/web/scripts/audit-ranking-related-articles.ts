/**
 * audit-ranking-related-articles — 都道府県ランキングの関連記事の全件の内訳と、表示・クリックの集計。
 *
 * 選び方はページと同じ関数を呼ぶ。全ランキングを次の 3 つに分ける (合計は母数と一致する)。
 *   合っている … 出す記事がある
 *   薄い       … 指標を使う記事はあるが、どれも条件に合わないので出さない
 *   無い       … 指標を使う公開記事が無い
 * GA4 は週次スナップショット (28 日の窓) を日付で重ねずにまとめる。同じ日は新しいスナップショットの値を使い、
 * 7 日そろった ISO 週だけを数える。
 *
 * 使い方:
 *   npx tsx --tsconfig apps/web/tsconfig.json apps/web/scripts/audit-ranking-related-articles.ts [--rows <出力先.json>]
 *   --rows 指標ごとの変更前後の記事と、URL・端末別の表示とクリックを書き出す
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { CONTENT_NAVIGATION, contentTagIds, type ContentLink, type ContentPage } from "@stats47/data-configs/content";
import { selectContentRecommendations } from "@stats47/data-configs/content/navigation";
import { CONTENT_ENTITY_LINKS, CONTENT_PAGE_GROUPS, readContentPageGroup } from "@stats47/data-configs/content/pages";

import { datasetDir } from "../../../config/datasets.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";
import { isoWeekOf } from "../../../packages/ops/src/metrics/periods.mjs";
import { parseCsv } from "../../../packages/ops/src/search-growth/lib/sources.mjs";
import { R2_PUBLIC_BASE_URL } from "../../../packages/types/mirror/site-config.cjs";
import { rankingArticleRejection, selectRankingRelated } from "../src/features/content-navigation/select-ranking-related";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const R2 = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_BASE_URL;
const rowsPath = process.argv.includes("--rows") ? process.argv[process.argv.indexOf("--rows") + 1] : undefined;

type Article = { slug: string; title: string; published: boolean; tags: { tagKey: string }[]; rankingRefs?: { rankingKey: string }[] };

async function main() {
  const response = await fetch(`${R2}/app/blog/all.json`, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`ブログの索引を読めない (HTTP ${response.status})`);
  const articles = ((await response.json()) as { articles: Article[] }).articles.filter((a) => a.published === true);
  const articlePages = articles.map((a) => ({
    id: `blog:${a.slug}`, kind: "blog", key: a.slug, title: a.title, href: `/blog/${a.slug}`, published: true,
    rankingKeys: (a.rankingRefs ?? []).map((r) => r.rankingKey), tagIds: contentTagIds(a.tags.map((t) => t.tagKey)),
  })) as ContentPage[];
  const groups = await Promise.all(CONTENT_PAGE_GROUPS.filter((g) => g.kind === "ranking" || g.kind === "theme").map((g) => readContentPageGroup(g.key)));
  const catalog = groups.flat();
  const themes = new Set(catalog.filter((p) => p.kind === "theme" && p.published).map((p) => p.id));
  const rankings = catalog.filter((p) => p.kind === "ranking" && p.published);
  const links = [...CONTENT_ENTITY_LINKS, ...CONTENT_NAVIGATION.links] as ContentLink[];
  const withTheme = new Set(links.filter((l) => themes.has(l.to)).map((l) => l.from));

  const rows = rankings.map((page) => {
    const candidates = selectContentRecommendations([page, ...articlePages], links, { sourceId: page.id, kinds: ["blog"], limit: Number.POSITIVE_INFINITY });
    const context = {
      rankingKey: page.key, rankingTitle: page.title,
      editorialIds: new Set(CONTENT_NAVIGATION.links.filter((l) => l.from === page.id).map((l) => l.to)),
    };
    const before = candidates.slice(0, 3).map((c) => c.key);
    const after = selectRankingRelated({ ...context, candidates, limit: 3 }).map((c) => c.key);
    const rejected = Object.fromEntries(candidates.flatMap((c) => {
      const reason = rankingArticleRejection(c, context);
      return reason ? [[c.key, reason]] : [];
    }));
    const fit = after.length ? "合っている" : candidates.length ? "薄い" : "無い";
    return { rankingKey: page.key, title: page.title, fit, theme: withTheme.has(page.id), before, after, rejected };
  });

  const count = (filter: (row: (typeof rows)[number]) => boolean) => rows.filter(filter).length;
  console.log(`## 指標の内訳 (母数 ${rows.length}、公開記事 ${articles.length})\n`);
  console.log("|区分|指標|うちテーマあり|\n|---|---:|---:|");
  for (const fit of ["合っている", "薄い", "無い"]) console.log(`|${fit}|${count((r) => r.fit === fit)}|${count((r) => r.fit === fit && r.theme)}|`);

  const change = (row: (typeof rows)[number]) => {
    if (row.before.join() === row.after.join()) return "変わらない";
    if (!row.after.length) return "すべて外れて出さない";
    if (row.after.every((slug) => row.before.includes(slug)) && row.after.length < row.before.length) return "本数が減る";
    if (row.after.length === row.before.length && row.after.every((slug) => row.before.includes(slug))) return "並びだけ変わる";
    return "別の記事が入る";
  };
  console.log("\n## 変更前 (指標を使う記事の先頭 3 本) との差\n\n|差|指標|\n|---|---:|");
  for (const kind of ["変わらない", "並びだけ変わる", "別の記事が入る", "本数が減る", "すべて外れて出さない"]) console.log(`|${kind}|${count((r) => change(r) === kind)}|`);
  const slots = rows.flatMap((r) => r.before.map((slug) => r.rejected[slug] ?? "kept"));
  console.log(`\n変更前の枠 ${slots.length} のうち、制作手順の記事 ${slots.filter((s) => s === "production").length}、題に指標の無い県の紹介 ${slots.filter((s) => s === "prefectureProfile").length}。変更後の枠 ${rows.reduce((sum, r) => sum + r.after.length, 0)}。`);

  const traffic = readTraffic(new Map(rows.map((r) => [r.rankingKey, r])));
  if (rowsPath) writeFileSync(resolve(rowsPath), JSON.stringify({ rankings: rows, traffic }, null, 1));
}

/** 2026-W51 の形式の related-articles.csv を日付で重ねずにまとめる */
function readTraffic(rankings: Map<string, { fit: string; after: string[]; rejected: Record<string, string> }>) {
  const directory = resolve(ROOT, datasetDir("ga4.snapshots"));
  const byDate = new Map<string, Record<string, string>[]>();
  for (const week of readdirSync(directory).sort()) {
    const file = resolve(directory, week, "related-articles.csv");
    if (!existsSync(file)) continue;
    const dates = new Map<string, Record<string, string>[]>();
    for (const row of parseCsv(readCsvParts(file)).rows as Record<string, string>[]) {
      dates.set(row.date, [...(dates.get(row.date) ?? []), row]);
    }
    for (const [date, rows] of dates) byDate.set(date, rows);
  }
  const weekOf = (date: string) => isoWeekOf(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}`);
  const daysInWeek = new Map<string, number>();
  for (const date of byDate.keys()) daysInWeek.set(weekOf(date), (daysInWeek.get(weekOf(date)) ?? 0) + 1);
  const weeks = [...daysInWeek].filter(([, days]) => days === 7).map(([week]) => week).sort();

  type Total = { impressions: number; clicks: number };
  const add = (map: Map<string, Total>, key: string, event: string, value: number) => {
    const total = map.get(key) ?? { impressions: 0, clicks: 0 };
    if (event === "nav_impression") total.impressions += value;
    else if (event === "nav_click") total.clicks += value;
    map.set(key, total);
  };
  const byWeek = new Map<string, Total>();
  const byUrl = new Map<string, Total>();
  const byStatus = new Map<string, Total>();
  for (const [date, rows] of byDate) {
    const week = weekOf(date);
    if (!weeks.includes(week)) continue;
    for (const row of rows) {
      const key = row.pagePath.match(/^\/ranking\/([^/?#]+)/)?.[1];
      if (row.nav_surface !== "ranking_blog" || !key) continue;
      const value = Number(row.eventCount);
      const ranking = rankings.get(key);
      const slug = row.nav_label.replace(/^blog:/, "");
      const status = !ranking ? "指標が公開一覧に無い"
        : ranking.after.includes(slug) ? "変更後も出る"
          : ranking.rejected[slug] ? `外す (${ranking.rejected[slug] === "production" ? "制作手順" : "県の紹介"})`
            : "今の候補では 3 本に入らない";
      add(byWeek, `${week}|${row.deviceCategory}`, row.eventName, value);
      add(byUrl, `${row.pagePath}|${row.deviceCategory}`, row.eventName, value);
      add(byStatus, status, row.eventName, value);
    }
  }
  const rate = ({ impressions, clicks }: Total) => (impressions ? `${((clicks / impressions) * 100).toFixed(2)}%` : "—");
  const table = (head: string, entries: [string[], Total][]) => {
    console.log(`\n|${head}|表示|クリック|クリック率|\n|${"---|".repeat(head.split("|").length)}---:|---:|---:|`);
    for (const [labels, total] of entries) console.log(`|${labels.join("|")}|${total.impressions}|${total.clicks}|${rate(total)}|`);
  };
  const entries = (map: Map<string, Total>) => [...map].map(([key, total]) => [key.split("|"), total] as [string[], Total]);
  console.log(`\n## 表示とクリック (ランキングの関連記事、国内、${weeks[0]} から ${weeks.at(-1)} まで ${weeks.length} 週)`);
  table("週の初日|端末", entries(byWeek).sort((a, b) => a[0].join().localeCompare(b[0].join())));
  table("表示した記事の扱い", entries(byStatus).sort((a, b) => b[1].impressions - a[1].impressions));
  table("URL|端末", entries(byUrl).sort((a, b) => b[1].impressions - a[1].impressions).slice(0, 15));
  console.log(`\nURL と端末の組は ${byUrl.size} 件 (上は表示の多い 15 件。全件は --rows)`);
  return { weeks, byUrl: entries(byUrl).map(([[url, device], total]) => ({ url, device, ...total })) };
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
