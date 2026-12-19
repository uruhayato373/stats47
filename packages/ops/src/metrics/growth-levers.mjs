/**
 * AdSense のページ種別ごとの記録から、今週どの施策 (レバー) に張るかの表を作る (純関数)。
 *
 * 入力は週次の CI が書く `data/adsense/history-page-types.csv` (週 × ページ種別の PV・収益・1,000 PV あたり収益) と、
 * TODO の台帳のカード。LLM は使わない。Claude はこの表を読んで張る施策を選ぶだけにする (スキル growth-levers。
 * 施策ごとの担当スキルのパスはスキル側の表が持つ)。
 *
 * - 施策ごとに、対象のページ種別の直近の週と、その前の 3 週の平均を比べる (PV・収益・1,000 PV あたり収益)
 * - 「PV が 10% 増えたら週に何円増えるか」(= 直近の週の収益 × 0.1) で並べる。同じ 1,000 PV あたり収益が続く前提の目安で、予測ではない
 * - 施策に結んだカードが待ち (`[待ち:X]`) なら、その施策は「待ち」として下に回し、理由と期日を出す
 * - SEO と家計調査は特定のページ種別に結べない横断の施策なので、並べ替えの外に置く
 */

/** @typedef {{week:string, page_type:string, page_views:string|number, revenue_yen:string|number}} PageTypeRow */
/** @typedef {{id:string, title?:string, tier?:string|null, kind?:string|null, executor?:string|null, waits?:string[], due?:string|null}} Card */

export const LEVERS = [
  {
    id: "ranking",
    label: "ランキングの追加",
    pageTypes: ["ranking-detail"],
    agent: "ranking-expander",
    cards: ["RANKING-PREF-LEVEL-GAP-01"],
  },
  {
    id: "blog",
    label: "ブログ記事",
    pageTypes: ["blog-detail"],
    agent: "article-writer",
    // 新規記事の本数は週次計画 (.claude/todo/weekly.md) の Must が持ち、結ぶカードは無い (BLOG-MUNI-SERIES-01 は 2026-12 に完了)
    cards: [],
  },
  {
    id: "municipality",
    label: "市区町村",
    // 市区町村のランキング (/municipalities/ranking) はページ種別の分類で「その他」に入る (page-type.mjs)
    pageTypes: ["other"],
    agent: "ranking-content-author",
    cards: ["MUNI-PREF-RANKING-WAVES-01"],
  },
  {
    id: "theme",
    label: "テーマページの説明",
    pageTypes: ["theme-detail"],
    agent: "theme-designer",
    cards: ["THEME-SEO-UNIFY-01"],
  },
  {
    id: "area",
    label: "都道府県のページ",
    pageTypes: ["area-detail"],
    agent: "area-curator",
    cards: [],
  },
];

/** 特定のページ種別に結べない横断の施策 (並べ替えの外) */
export const CROSS_LEVERS = [
  { id: "seo", label: "SEO 改善", agent: "gsc-analyst", cards: ["CONTENT-FOLLOWUP-01"] },
  { id: "kakei", label: "家計調査", agent: "article-writer", cards: ["KAKEI-PRODUCTION-REMAINS-01"] },
];

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** カードの状態の 1 行。無い・待ち・オーナー作業を見分ける */
export function cardState(card, id) {
  if (!card) return { id, state: "missing", note: "台帳にカードが無い" };
  const waits = card.waits ?? [];
  if (waits.length) return { id, state: "waiting", note: `待ち: ${waits.join("・")}${card.due ? ` (期日 ${card.due})` : ""}` };
  if (card.executor === "ユーザー") return { id, state: "owner", note: "オーナーの作業が要る" };
  if (card.tier === "high" && card.kind === "不具合") return { id, state: "fix-first", note: "先に直す不具合 (🔴)" };
  return { id, state: "ready", note: "着手できる" };
}

/**
 * @param {{rows: PageTypeRow[], cards?: Card[], week?: string}} input week を省くと記録の最新の週
 */
export function computeGrowthLevers({ rows, cards = [], week }) {
  const weeks = [...new Set(rows.map((r) => r.week))].sort();
  const target = week ?? weeks.at(-1);
  if (!target || !weeks.includes(target)) throw new Error(`page-type の記録に ${target ?? "週"} が無い`);
  const prevWeeks = weeks.filter((w) => w < target).slice(-3);
  const byId = new Map(cards.map((c) => [c.id, c]));

  const sum = (types, w, field) =>
    rows.filter((r) => r.week === w && types.includes(r.page_type)).reduce((s, r) => s + num(r[field]), 0);
  const window = (types) => {
    const pv = sum(types, target, "page_views");
    const revenue = sum(types, target, "revenue_yen");
    const prevPv = prevWeeks.length ? prevWeeks.reduce((s, w) => s + sum(types, w, "page_views"), 0) / prevWeeks.length : null;
    const prevRevenue = prevWeeks.length ? prevWeeks.reduce((s, w) => s + sum(types, w, "revenue_yen"), 0) / prevWeeks.length : null;
    return {
      pageViews: pv,
      revenueYen: Math.round(revenue),
      rpm: pv > 0 ? Math.round((revenue / pv) * 1000 * 10) / 10 : null,
      pvChange: prevPv ? Math.round((pv / prevPv - 1) * 1000) / 10 : null,
      revenueChange: prevRevenue ? Math.round((revenue / prevRevenue - 1) * 1000) / 10 : null,
      upliftPer10pctPv: Math.round(revenue * 0.1),
    };
  };
  const allTypes = [...new Set(rows.map((r) => r.page_type))];
  const site = window(allTypes);

  const levers = LEVERS.map((l) => {
    const cardStates = l.cards.map((id) => cardState(byId.get(id), id));
    const blocked = cardStates.find((c) => c.state === "waiting");
    return { ...l, ...window(l.pageTypes), revenueShare: site.revenueYen ? Math.round((window(l.pageTypes).revenueYen / site.revenueYen) * 1000) / 10 : null, cardStates, blocked: blocked ? blocked.note : null };
  }).sort((a, b) => Number(Boolean(a.blocked)) - Number(Boolean(b.blocked)) || b.upliftPer10pctPv - a.upliftPer10pctPv);

  const cross = CROSS_LEVERS.map((l) => ({ ...l, cardStates: l.cards.map((id) => cardState(byId.get(id), id)) }));
  return { week: target, comparedWith: prevWeeks, site, levers, cross };
}

const yen = (v) => `¥${Math.round(v).toLocaleString("ja-JP")}`;
const pct = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${v}%`);

/** 表 (Markdown)。スキルと週次の計画が読む */
export function renderGrowthLevers(result) {
  const lines = [
    `## 施策の表 ${result.week} (比べた週: ${result.comparedWith.join("・") || "なし"} の平均)`,
    "",
    `サイト全体: PV ${result.site.pageViews.toLocaleString("ja-JP")} (${pct(result.site.pvChange)})・収益 ${yen(result.site.revenueYen)} (${pct(result.site.revenueChange)})・1,000 PV あたり ${yen(result.site.rpm ?? 0)}`,
    "",
    "| 順 | 施策 | PV | PV の増減 | 1,000 PV あたり | 収益 | 収益の割合 | PV +10% で | カード | 担当 |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...result.levers.map((l, i) =>
      `| ${l.blocked ? "待ち" : i + 1} | ${l.label} | ${l.pageViews.toLocaleString("ja-JP")} | ${pct(l.pvChange)} | ${l.rpm == null ? "—" : yen(l.rpm)} | ${yen(l.revenueYen)} | ${l.revenueShare ?? "—"}% | +${yen(l.upliftPer10pctPv)}/週 | ${l.cardStates.map((c) => `${c.id}: ${c.note}`).join("<br>") || "—"} | ${l.agent} |`,
    ),
    "",
    "横断の施策 (特定のページ種別に結べないので並べ替えの外):",
    "",
    ...result.cross.map((l) => `- ${l.label} (${l.agent}): ${l.cardStates.map((c) => `${c.id}: ${c.note}`).join(" / ")}`),
    "",
    "> 「PV +10% で」は、直近の週の 1,000 PV あたり収益が続くとした目安で、予測ではない。",
  ];
  return lines.join("\n");
}
