/**
 * 左サイドメニューの唯一の定義 (SSOT) と、現在地の判定。React に依存しない純モジュール
 * (Nav の表示部品と、ルート実在を確かめるテストの両方が import する。doboku-note admin-app の channel-registry と同じ考え方)。
 * グループと並びは領域の正本 (data/business/domains.json) から作る。URL を変えたら tests/unit/nav-registry.test.ts が「ルートが実在するか」で止める。
 */

import domainsConfig from "../../../data/business/domains.json";

import { channelsOf, type ChannelGroup } from "./channel-registry";

export type NavItem = { href: string; label: string };
/** 折りたたみの第二階層 (公式 SidebarMenuSub)。現在地を含む枝だけ開いて表示する */
export type NavBranch = { label: string; children: readonly NavItem[] };
export type NavEntry = NavItem | NavBranch;
/** href はグループ名のリンク先 (領域の概要 /domains/<id>)。ホームのグループは持たない */
export type NavGroup = { title: string | null; href?: string; items: readonly NavEntry[] };

export function isBranch(entry: NavEntry): entry is NavBranch {
  return "children" in entry;
}

/** チャネルの枝。枝の名前は domains.json の nav の label、中身は channel-registry.ts から作り、ここにチャネル名を直書きしない */
function channelBranch(label: string, group: ChannelGroup): NavBranch {
  return { label, children: channelsOf(group).map(({ href, label }) => ({ href, label })) };
}

type DomainNavEntry = { label: string; kind: string } & ({ href: string } | { channels: ChannelGroup } | { children: readonly NavItem[] });
type Domain = { id: string; label: string; role: string; nav: readonly DomainNavEntry[] };

/**
 * グループ = 領域。並び・見出し・項目は領域の正本 `data/business/domains.json` から作り、ここに直書きしない
 * (役割の順: 決める → 売る → 集める → つくる → 支える。検査は `npm run check-domains`)。
 * チャネルは最上位に並べず、チャネルの領域の枝 (note・Kindle / SNS) に入れる。
 */
export const NAV_GROUPS: readonly NavGroup[] = [
  { title: null, items: [{ href: "/", label: "ホーム" }] },
  ...(domainsConfig.domains as readonly Domain[]).map((d) => ({
    title: d.label,
    href: `/domains/${d.id}`,
    items: d.nav.map((n): NavEntry =>
      "channels" in n
        ? channelBranch(n.label, n.channels)
        : "children" in n
          ? { label: n.label, children: n.children.map(({ href, label }) => ({ href, label })) }
          : { href: n.href, label: n.label },
    ),
  })),
];

/** 作業の入口。href は最初に開く画面、screens はその作業で続けて使う既存の画面 */
export type WorkEntry = { label: string; href: string; screens: readonly NavItem[] };

/**
 * 左メニューの最上部に置く 5 つの作業の入口 (TRAFFIC-ADMIN-01)。画面は増やさず、下の領域のメニューにある画面を作業の順に束ねる。
 * 領域のメニューは全部残し、普段は見出しだけに畳む (openGroupTitle)。現在地 (パンくず) は領域の側だけで決める。
 */
export const WORK_ENTRIES: readonly WorkEntry[] = [
  {
    label: "今日の判断",
    href: "/",
    screens: [
      { href: "/", label: "収益と流入の変化" },
      { href: "/plan/status", label: "作業と承認待ち" },
      { href: "/strategy/effects", label: "判定日を迎えた施策" },
      { href: "/ops/quality", label: "計測と配信の遅れ" },
    ],
  },
  {
    label: "アクセスを調べる",
    href: "/site/page-audit?tab=decline",
    screens: [
      { href: "/site/page-audit?tab=decline", label: "検索が減った URL" },
      { href: "/site/index-coverage", label: "検索の登録" },
      { href: "/strategy/revenue?tab=pages", label: "ページ別の閲覧と収益" },
      { href: "/site/municipality-rankings", label: "市区町村の公開時期別" },
    ],
  },
  {
    label: "記事とデータを作る",
    href: "/site/questions",
    screens: [
      { href: "/site/questions", label: "問い" },
      { href: "/site/blog", label: "記事" },
      { href: "/site/rankings", label: "都道府県ランキング" },
      { href: "/data/assets", label: "データ資産" },
    ],
  },
  {
    label: "公開と配信を確かめる",
    href: "/site/queues",
    screens: [
      { href: "/site/queues", label: "公開待ち" },
      { href: "/channel/status", label: "投稿の状況" },
      { href: "/ops/workflows", label: "自動処理の成否" },
    ],
  },
  {
    label: "結果を残す",
    href: "/plan/reviews/analyses",
    screens: [
      { href: "/plan/reviews/analyses", label: "分析と判断の記録" },
      { href: "/plan/reviews/weekly", label: "週次の振り返り" },
      { href: "/strategy/effects", label: "効果の判定" },
      { href: "/docs", label: "文書" },
    ],
  },
];

/** 入口の中の画面か。query 付きの画面 (?tab=decline) は query まで一致したときだけ当たりにする */
export function isWorkScreenActive(pathname: string, searchParams: Pick<URLSearchParams, "get">, href: string): boolean {
  const [path, query] = href.split("?");
  if (path === "/" ? pathname !== "/" : pathname !== path && !pathname.startsWith(path + "/")) return false;
  return !query || [...new URLSearchParams(query)].every(([key, value]) => searchParams.get(key) === value);
}

/** 枝の中まで含めた全項目の href (現在地の親子判定とテストが使う) */
export function navHrefs(groups: readonly NavGroup[]): string[] {
  return groups.flatMap((g) => g.items.flatMap((e) => (isBranch(e) ? e.children.map((c) => c.href) : [e.href])));
}

/** ルート以外は前方一致。 */
export function isActive(
  pathname: string,
  searchParams: Pick<URLSearchParams, "get">,
  href: string,
): boolean {
  const [path] = href.split("?");
  if (href === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(path + "/");
}

/** 前方一致の親 (/strategy) は、より具体的な項目 (/strategy/lanes) も一致するときは譲る */
export function hasMoreSpecificMatch(pathname: string, href: string, hrefs: readonly string[]): boolean {
  const path = href.split("?")[0];
  return hrefs.some((other) => {
    const o = other.split("?")[0];
    return o.startsWith(path + "/") && (pathname === o || pathname.startsWith(o + "/"));
  });
}

export type NavCrumb = { label: string; href?: string };

/**
 * 上部バーの現在地 (グループ ＞ 枝 ＞ ページ)。メニューと同じ判定 (isNavItemActive) で現在の項目を探す。
 * メニューに無いページ (詳細ページなど) は、前方一致する一番近い項目までを返す。何も一致しなければ空配列。
 */
export function navTrail(
  pathname: string,
  searchParams: Pick<URLSearchParams, "get">,
  groups: readonly NavGroup[] = NAV_GROUPS,
): NavCrumb[] {
  const hrefs = navHrefs(groups);
  for (const group of groups) {
    const head: NavCrumb[] = group.title ? [{ label: group.title, href: group.href }] : [];
    for (const entry of group.items) {
      const items = isBranch(entry) ? entry.children : [entry];
      for (const item of items) {
        if (!isNavItemActive(pathname, searchParams, item.href, hrefs)) continue;
        const branch = isBranch(entry) ? [{ label: entry.label }] : [];
        return [...head, ...branch, { label: item.label, href: item.href }];
      }
    }
    if (group.href && pathname === group.href && group.title) return [{ label: group.title, href: group.href }];
  }
  return [];
}

/** メニュー項目が現在地か。より具体的な項目が一致するときは親 (/strategy) は譲る。 */
export function isNavItemActive(
  pathname: string,
  searchParams: Pick<URLSearchParams, "get">,
  href: string,
  allHrefs: readonly string[],
): boolean {
  return isActive(pathname, searchParams, href) && !hasMoreSpecificMatch(pathname, href, allHrefs);
}

/** 開いた状態で描く領域の見出し。作業の入口に出ている画面では、同じ項目を二重に見せないために null (全部畳む) */
export function openGroupTitle(
  pathname: string,
  searchParams: Pick<URLSearchParams, "get">,
  groups: readonly NavGroup[] = NAV_GROUPS,
  work: readonly WorkEntry[] = WORK_ENTRIES,
): string | null {
  if (work.some((entry) => entry.screens.some((screen) => isWorkScreenActive(pathname, searchParams, screen.href)))) return null;
  return navTrail(pathname, searchParams, groups)[0]?.label ?? null;
}

/** 検索中は枝の中も一段にし、項目名・領域・URL から直接開けるようにする。 */
export function filterNav(groups: readonly NavGroup[], query: string): readonly NavGroup[] {
  const normalize = (s: string) => s.normalize("NFKC").toLowerCase();
  const terms = normalize(query).trim().split(/\s+/);
  if (!terms[0]) return groups;
  return groups.flatMap((group) => {
    const items = group.items.flatMap((entry) => {
      const children = isBranch(entry) ? entry.children : [entry];
      return children.filter((item) => {
        const text = normalize([group.title, entry.label, item.label, item.href].join(" "));
        return terms.every((term) => text.includes(term));
      });
    });
    return items.length ? [{ ...group, items }] : [];
  });
}
