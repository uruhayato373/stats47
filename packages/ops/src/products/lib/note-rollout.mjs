// 公開記録と最近の反応は毎回読み直す。企画の採用、会費の設定、外部送信は行わない。
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { datasetDir, datasetPath } from "../../../../../config/datasets.mjs";
import { loadRolloutInputs } from "./data-pack-rollout-io.mjs";
import { measureProducts } from "./data-pack-measure.mjs";
import { buildPopulation } from "./data-pack-rollout.mjs";

export function loadNoteRolloutInputs(root) {
  const read = (id) => JSON.parse(readFileSync(join(root, datasetPath(id)), "utf8"));
  const path = join(root, datasetDir("note.dashboard"), "latest.json");
  const dashboard = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
  const covers = read("note.cover-assets");
  if (read("note.articles").account !== "stats47" || covers.account !== "stats47") throw Error("note アカウントの不一致");
  const receipt = (name) => JSON.parse(readFileSync(join(root, datasetDir("products.publication-receipts"), name), "utf8"));
  return {
    rebuilt: receipt("note-pack-boundary-rebuild-2026-12-22.json"),
    replacement: receipt("note-pack-attachment-replacement-2026-12-22.json"),
    ...loadRolloutInputs(root), dashboard, covers: covers.articles, plan: read("note.rollout"),
  };
}

export function readNoteRollout(root) {
  return buildNoteRollout(loadNoteRolloutInputs(root));
}

function index(rows, field) {
  const result = new Map();
  for (const row of rows) {
    if (result.has(row[field])) throw Error(field + " の重複 " + row[field]);
    result.set(row[field], row);
  }
  return result;
}

const byViews = (a, b) => (b.views ?? -1) - (a.views ?? -1);
const publicUrl = (url) => /^https:\/\/note\.com\/stats47\/n\/n[a-z0-9]+$/.test(url);

export function buildNoteRollout({ plan, dashboard, articles, covers, landings, evidence, ledger, strategy, designs, soldDeliveries, rebuilt, replacement, measurementInputs }) {
  if (dashboard && dashboard.account !== "stats47") throw Error("別アカウントの計測");
  const catalog = index(articles, "key");
  const assets = index(covers, "articleKey");
  const metrics = index((dashboard?.articles ?? []).filter((a) => a.catalogKey), "catalogKey");
  const population = buildPopulation({ articles, landings, evidence, ledgerProducts: ledger.products });
  const measurement = measureProducts({ rows: population.rows, ...measurementInputs });
  const products = index(population.rows.filter((r) => r.productId), "productId");
  const failures = population.anomalies.map((a) => a.ref + " " + a.reason);
  const used = new Set();
  const targets = new Set();
  const measured = (article) => {
    if (!article || !publicUrl(article.noteUrl)) return null;
    const m = metrics.get(article.key);
    return m && m.publicationStatus === "published" && m.url === article.noteUrl && m.noteId === m.url?.split("/").pop()
      ? m : null;
  };
  function source(key) {
    used.add(key);
    const a = catalog.get(key);
    if (!a || a.isPaid || a.status !== "published" || !publicUrl(a.noteUrl)) {
      failures.push(key + " 無料の関連記事を要確認");
      return { title: key, views: null, url: null };
    }
    return { title: a.title, views: measured(a)?.pageViews ?? null, url: a.noteUrl };
  }
  function progress(key, member, headline) {
    if (targets.has(key)) throw Error("企画キーの重複 " + key);
    targets.add(key);
    const a = catalog.get(key);
    const issue = (reason) => {
      failures.push(key + " " + reason);
      return { state: "要確認", action: reason };
    };
    if (articles.some((other) => other.key !== key && other.title === (a?.title ?? headline))) return issue("同名記事を照合");
    if (!a) return { state: "企画", action: "出典を確認して原稿を作る" };
    if (a.isPaid !== member || (a.vertical === "membership") !== member ||
        a.body?.store !== (member ? "r2-private" : "r2-public")) return issue("公開範囲と本文の保存先を照合");
    if (a.status === "published") {
      if (!publicUrl(a.noteUrl) || !a.publishedAt || !a.body.manifest) return issue("公開記録が不足");
      const until = new Date(a.publishedAt);
      until.setUTCDate(until.getUTCDate() + 28);
      return { state: "公開済み", reviewOn: until.toISOString().slice(0, 10), url: a.noteUrl, action: (member ? "非会員からの閲覧制限を確認。利用と継続" : "送客と見本の利用") +
        "を " + until.toISOString().slice(0, 10) + " に点検。再投稿しない", views: measured(a)?.pageViews ?? null };
    }
    if (a.status !== "draft" || a.noteUrl) return issue("公開状態を再照合");
    const body = Boolean(a.body.manifest?.sha256);
    const cover = Boolean(assets.get(key)?.approvedRevisionId);
    return { state: "下書き", action: !body ? "本文を保存" : !cover ? "表紙を制作・採用" : "既存の本文と採用表紙を照合し、内容と公開範囲をレビュー" };
  }
  const membership = plan.planPublishedOn ? "プラン公開記録 " + plan.planPublishedOn :
    "本人が職場の了解と掲示板プランの公開を確認するまで、開始告知・会員配信・既存記事からの入会案内を保留";
  let previous = null;
  const lessons = [...plan.series, ...plan.specials].map((lesson, i) => {
    const number = i < plan.series.length ? i + 1 : null;
    const item = progress(lesson.key, true, lesson.topic);
    const gates = [];
    if (!plan.planPublishedOn) gates.push("プラン公開の記録待ち");
    if (number && previous) gates.push("先に第" + previous + "回を公開");
    if (number === 3 && !plan.windowsCheckedOn) gates.push("ZIPのWindows実機確認待ち");
    if (number && item.state !== "公開済み") previous ??= number;
    if (item.state === "公開済み" && gates.length) failures.push(lesson.key + " 公開前提を要確認");
    return { ...lesson, number, ...item, gates, source: lesson.sourceKey ? source(lesson.sourceKey) : null };
  });
  const campaigns = index(plan.campaigns, "productId");
  const excluded = [];
  for (const product of products.values()) {
    if (campaigns.has(product.productId)) continue;
    if (product.productId === "MUNI-MANUFACTURING") excluded.push("市区町村の製造業商品は現状維持（EXP-007 終了）");
    else failures.push(product.productId + " 展開案または除外理由が必要");
  }
  const ideas = plan.campaigns.map((c) => {
    const id = c.productId;
    const p = products.get(id);
    const design = designs.find((d) => d.productId === id);
    const use = design?.use;
    const lp = landings.find((l) => l.productId === id);
    const ev = evidence.find((e) => e.productId === id);
    const show = lp?.examples.find((e) => e.id === c.exampleId);
    const stance = strategy.lines.find((line) => line.id === p?.line)?.stance;
    const related = source(c.sourceKey);
    const key = "h-practice-" + id.toLowerCase();
    const free = progress(key, false, c.headline);
    const memberKey = "membership-practice-" + id.toLowerCase();
    const practice = progress(memberKey, true, c.member);
    if (practice.state === "公開済み" && !plan.planPublishedOn) failures.push(memberKey + " プラン公開の記録待ち");
    // 作成例は旧版に由来する。境界を改訂した商品は、CSVの同一性だけを2つの受領記録で辿る。
    const sold = soldDeliveries[id];
    const revision = rebuilt.packs.find((r) => r.id === id);
    const receipt = replacement.replaced.find((r) => r.productId === id);
    const sha = ev?.sourceArchive?.sha256;
    const sameData = sha && sold?.sha256 && (sha === sold.sha256 ||
      (revision?.baseSha256 === sha && revision.sha256 === sold.sha256 && rebuilt.version === sold.version
        && revision.unchanged.some((file) => file === "data.csv" || file === id + "/data.csv")
        && replacement.version === sold.version && receipt?.archiveSha256 === sold.sha256
        && receipt.noteUrl === catalog.get(p?.articleKey)?.noteUrl));
    const verified = p && !p.issues.length && ["theme", "all-in-one"].includes(p.productClass)
      && show && use && ev?.selectedMetrics?.length && sameData
      && ev.examples.filter((e) => e.id === c.exampleId).length === 1 && related.url;
    if (!verified) failures.push(id + " 販売版、見本、商品設計または関連記事が不一致");
    const active = Boolean(verified && ["keep", "price-test"].includes(stance));
    const sample = active ? "https://stats47.jp/products/data-" + id.toLowerCase() + "#example-" + c.exampleId : null;
    const sale = measured(catalog.get(p?.articleKey));
    const stats = measurement.products.find((m) => m.productId === id);
    const feedback = stats?.units > 0 ? "販売明細と返金、対応時間を点検" :
      stats?.units == null ? "販売明細の対象期間を確認" :
      stats.O == null ? "購入先への遷移を確認" :
      stats.O > 0 ? "購入前に収録範囲と利用条件が分かるか点検" : "無料の作成例から購入案内までの経路を点検";
    return {
      ...c, key, free, memberKey, practice, related, views: related.views, sample,
      feedback, units: stats?.units ?? null, salesPeriod: stats?.salesPeriod ?? null,
      clicks: stats?.O ?? null, impressions: stats?.B ?? null,
      product: p?.displayTitle ?? id, productViews: sale?.pageViews ?? null, salesYen: sale?.salesJpy ?? null,
      productIdea: design?.improvement?.gaps?.[0], buyer: use?.buyer, outcome: use?.finishedFigure, saved: use?.savedSteps ?? [],
      metrics: ev?.selectedMetrics ?? [], version: sold?.version, exampleVersion: ev?.deliveryVersion, caveats: lp?.purchaseNotes ?? [],
      draft: active && free.state === "企画"
        ? [c.headline, c.lead, c.exercise, lp.purchaseNotes[0], "図で確かめる　" + show.heading, sample].join("\n\n") : null,
      action: active ? free.action : "案内を保留。商品方針と見本の一致を確認",
    };
  }).sort(byViews);
  const discover = articles.filter((a) => a.status === "published" && !a.isPaid && !used.has(a.key)
    && !targets.has(a.key) && publicUrl(a.noteUrl) && measured(a)?.pageViews > 0)
    .map((a) => ({ key: a.key, title: a.title, url: a.noteUrl, views: measured(a).pageViews })).sort(byViews).slice(0, 5);
  return {
    period: dashboard?.period ?? null, complete: dashboard?.coverage?.complete === true,
    membership, lessons, ideas, excluded, discover, failures, week: measurement.week,
    productChecks: ideas.filter((c) => c.sample && (c.units > 0 || c.clicks > 0))
      .sort((a, b) => (b.units ?? 0) - (a.units ?? 0) || (b.clicks ?? 0) - (a.clicks ?? 0))
      .map((c) => c.productId),
    nextFree: ideas.find((c) => c.sample && c.free.state === "下書き")?.key ?? ideas.find((c) => c.draft)?.key ?? null,
    nextLesson: lessons.find((l) => l.number && l.state !== "公開済み")?.key ?? null,
    nextWriting: lessons.find((l) => l.number && l.state === "企画")?.key ?? null,
  };
}
