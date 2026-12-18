/**
 * データ資産の全体像 (管理画面 /data/assets) の集計。台帳の件数を数えるだけの純関数で、読み込みは lib/server/data-assets.ts。
 * 「持っている資産」と「公開しているページ」を別の表にする (事業戦略 §4.10: 資産と公開を分けて管理する)。
 * 読めなかった台帳は 0 件にせず、件数を null (未確認) にして理由を残す。
 */
export type AssetRow = { label: string; count: number | null; note: string; href?: string; source: string };
export type PageKindRow = { kind: string; label: string; total: number; published: number };

export const PAGE_KIND_LABELS: Record<string, string> = {
  ranking: "都道府県ランキング",
  "municipality-ranking": "全国市区町村ランキング",
  blog: "ブログ記事",
  theme: "全国テーマ",
  "area-theme": "都道府県別テーマ",
  "municipality-theme": "市区町村テーマ",
  area: "都道府県ページ",
  city: "市区町村ページ",
  survey: "調査別ページ",
  category: "カテゴリ",
  tag: "タグ",
  geo: "GIS 分析",
  "geo-layer": "GIS データ",
  product: "商品",
  page: "固定ページ",
};

/** ページ台帳の行を種別ごとに数える。published が false でない行を公開と数える */
export function countPagesByKind(pages: ReadonlyArray<{ kind?: string; published?: boolean }>): PageKindRow[] {
  const acc = new Map<string, { total: number; published: number }>();
  for (const page of pages) {
    const kind = page.kind ?? "unknown";
    const row = acc.get(kind) ?? { total: 0, published: 0 };
    row.total += 1;
    if (page.published !== false) row.published += 1;
    acc.set(kind, row);
  }
  return [...acc.entries()]
    .map(([kind, row]) => ({ kind, label: PAGE_KIND_LABELS[kind] ?? kind, ...row }))
    .sort((a, b) => b.published - a.published || a.kind.localeCompare(b.kind));
}

type Wave = { id: string; status: string; keys: string[] };

/** 県内市区町村ランキングの台帳: 出すと決めた指標の数・ページ数 (指標 × 47 県)・順番待ち */
export function summarizePrefectureRankingWaves(ledger: { waves: Wave[]; queue: string[] }, prefectureCount = 47) {
  const released = ledger.waves.filter((wave) => wave.status === "released").reduce((sum, wave) => sum + wave.keys.length, 0);
  const planned = ledger.waves.filter((wave) => wave.status !== "released").reduce((sum, wave) => sum + wave.keys.length, 0);
  return { released, planned, queued: ledger.queue.length, pages: released * prefectureCount };
}
