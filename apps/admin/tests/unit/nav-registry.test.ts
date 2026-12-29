import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CHANNELS, channelsOf } from "@/lib/channel-registry";
import { filterNav, NAV_GROUPS, WORK_ENTRIES, isBranch, isNavItemActive, isWorkScreenActive, navHrefs, navTrail, openGroupTitle } from "@/lib/nav-registry";

import domainsConfig from "../../../../data/business/domains.json";

const APP_DIR = path.resolve(__dirname, "../../app");
const params = (query = "") => new URLSearchParams(query);
const hrefs = navHrefs(NAV_GROUPS);

describe("nav-registry (左メニューの SSOT)", () => {
  it("メニューの全項目 (枝の中も含む) に対応するページ (app/<path>/page.tsx) が実在する", () => {
    for (const href of hrefs) {
      const route = href.split("?")[0];
      const page = path.join(APP_DIR, route === "/" ? "" : route, "page.tsx");
      expect(existsSync(page), `${href} → ${page}`).toBe(true);
    }
  });

  it("グループは領域の正本 domains.json の並び (決める → 売る → 集める → つくる → 支える) で、ホームだけが先頭に付く", () => {
    expect(NAV_GROUPS.map((g) => g.title)).toEqual([null, ...domainsConfig.domains.map((d) => d.label)]);
    expect(NAV_GROUPS[1]?.title).toBe("戦略");
    expect(NAV_GROUPS.at(-1)?.title).toBe("管理");
  });

  it("領域のグループ名は領域の概要 (/domains/<id>) へリンクし、そのページは動的ルートで実在する", () => {
    expect(NAV_GROUPS.slice(1).map((g) => g.href)).toEqual(domainsConfig.domains.map((d) => `/domains/${d.id}`));
    expect(NAV_GROUPS[0]?.href).toBeUndefined();
    expect(existsSync(path.join(APP_DIR, "domains", "[id]", "page.tsx"))).toBe(true);
  });

  it("戦略のグループは判断の画面だけで、資料 (共通方針・文書) をメニューに出さない", () => {
    const strategy = NAV_GROUPS.find((g) => g.title === "戦略");
    const items = navHrefs(strategy ? [strategy] : []);
    expect(items).toContain("/strategy");
    for (const reference of ["/strategy/policy", "/docs"]) expect(hrefs).not.toContain(reference);
  });

  it("href が重複しない (同じ画面が二重に出ない)", () => {
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("全チャネルがメニューに載り、「チャネル」グループの先頭 2 つの枝 (note・Kindle = books / SNS = social。3 つ目は固定の枝「図と画像」) に channel-registry の順で入る", () => {
    const branches = NAV_GROUPS.find((g) => g.title === "チャネル")?.items.filter(isBranch) ?? [];
    expect(branches.map((b) => b.label)).toEqual(["note・Kindle", "SNS", "図と画像"]);
    for (const [branch, group] of [[branches[0], "books"], [branches[1], "social"]] as const) {
      expect(branch?.children.map((c) => c.href), group).toEqual(channelsOf(group).map((c) => c.href));
    }
    // 新しいチャネルを registry に足したらメニューにも出る (直書きの取り残しを防ぐ)
    for (const channel of CHANNELS) expect(hrefs).toContain(channel.href);
  });

  it("チャネルのサブ画面 (/channel/note/covers) でも、そのチャネルが現在地になる", () => {
    expect(isNavItemActive("/channel/note/covers", params(), "/channel/note", hrefs)).toBe(true);
    expect(isNavItemActive("/channel/note/covers", params(), "/channel", hrefs)).toBe(false);
  });

  it("より具体的な項目が一致するとき、親 (/strategy) は現在地にならない", () => {
    expect(isNavItemActive("/strategy/lanes", params(), "/strategy", hrefs)).toBe(false);
    expect(isNavItemActive("/strategy/lanes", params(), "/strategy/lanes", hrefs)).toBe(true);
    expect(isNavItemActive("/strategy", params(), "/strategy", hrefs)).toBe(true);
  });

  it("/channel は完全一致だけ (子の /channel/note が親を点灯させない)", () => {
    expect(isNavItemActive("/channel/note", params(), "/channel", hrefs)).toBe(false);
    expect(isNavItemActive("/channel", params(), "/channel", hrefs)).toBe(true);
  });

  it("TODO の層は URL のパスで現在地が決まる (/plan/week は今週、/strategy/effects は効果の判定待ち。他の層を点灯させない)", () => {
    expect(isNavItemActive("/plan/week", params(), "/plan/week", hrefs)).toBe(true);
    expect(isNavItemActive("/plan/week", params(), "/plan/month", hrefs)).toBe(false);
    expect(isNavItemActive("/plan/week", params("t=high"), "/plan/week", hrefs)).toBe(true);
    expect(isNavItemActive("/plan/backlog", params(), "/plan/backlog", hrefs)).toBe(true);
    expect(isNavItemActive("/strategy/effects", params(), "/strategy/effects", hrefs)).toBe(true);
    expect(isNavItemActive("/strategy/effects", params(), "/strategy", hrefs)).toBe(false);
  });

  it("メニューの全 href の先頭は領域 id と一致する (check-domains と同じ規則)", () => {
    for (const d of domainsConfig.domains) {
      const domainHrefs = d.nav.flatMap((n) =>
        "href" in n ? [n.href as string] : "children" in n ? (n.children as { href: string }[]).map((c) => c.href) : [],
      );
      for (const href of domainHrefs) {
        expect(href.split("?")[0].split("/")[1], `${d.id}: ${href}`).toBe(d.id);
      }
    }
  });

  it("ホームは / だけ", () => {
    expect(isNavItemActive("/", params(), "/", hrefs)).toBe(true);
    expect(isNavItemActive("/ops/quality", params(), "/", hrefs)).toBe(false);
  });

  it("上部バーの現在地は、メニューと同じ判定でグループ ＞ 枝 ＞ ページを返す", () => {
    const labels = (p: string, q?: string) => navTrail(p, params(q)).map((c) => c.label);
    const covers = labels("/channel/note/covers");
    expect(covers.at(-1)).toBe("note");
    expect(covers).toContain("note・Kindle");
    expect(labels("/strategy/lanes").at(-1)).toBe("領域と構え");
    expect(labels("/")).toEqual(["ホーム"]);
    expect(labels("/no-such-page")).toEqual([]);
    expect(labels("/site/questions/issue%3AM01").at(-1)).toBe("問い");
    for (const href of navHrefs(NAV_GROUPS)) {
      const [p, q] = href.split("?");
      expect(navTrail(p, params(q)).at(-1)?.href, href).toBe(href);
    }
  });
});

describe("作業の入口", () => {
  it("5 つの入口を作業の順に置き、どの画面も実在する", () => {
    expect(WORK_ENTRIES.map((e) => e.label)).toEqual(["今日の判断", "アクセスを調べる", "記事とデータを作る", "公開と配信を確かめる", "結果を残す"]);
    for (const { href } of WORK_ENTRIES.flatMap((e) => [e, ...e.screens])) {
      const route = href.split("?")[0];
      expect(existsSync(path.join(APP_DIR, route === "/" ? "" : route, "page.tsx")), href).toBe(true);
    }
  });

  it("入口の最初の画面は、その入口の一覧の先頭にある (押した先で現在地を見失わない)", () => {
    for (const entry of WORK_ENTRIES) expect(entry.screens[0]?.href).toBe(entry.href);
  });

  it("同じ画面の別タブは、query まで一致した入口だけを現在地にする", () => {
    expect(isWorkScreenActive("/site/page-audit", params("tab=decline&url=/blog/a"), "/site/page-audit?tab=decline")).toBe(true);
    expect(isWorkScreenActive("/site/page-audit", params("tab=technical"), "/site/page-audit?tab=decline")).toBe(false);
    expect(isWorkScreenActive("/site/blog", params(), "/")).toBe(false);
  });
});

describe("領域の開閉", () => {
  it("作業の入口に出ている画面では、領域を全部畳む", () => {
    for (const { href } of WORK_ENTRIES.flatMap((e) => e.screens)) {
      const [path, query] = href.split("?");
      expect(openGroupTitle(path, params(query)), href).toBeNull();
    }
  });

  it("入口に無い画面では、その画面の領域だけを開いて現在地を見失わせない", () => {
    expect(openGroupTitle("/strategy/lanes", params())).toBe("戦略");
    expect(openGroupTitle("/site/page-audit", params("tab=technical"))).toBe("サイト");
    expect(openGroupTitle("/channel/note/covers", params())).toBe("チャネル");
    expect(openGroupTitle("/domains/ops", params())).toBe("管理");
    expect(openGroupTitle("/no-such-page", params())).toBeNull();
  });
});

it("メニュー検索は枝内の項目を直接開け、解除で領域と並びが戻る", () => {
  expect(navHrefs(filterNav(NAV_GROUPS, "戦略 ＧＲＯＷＴＨ"))).toEqual(["/strategy/growth"]);
  expect(navHrefs(filterNav(NAV_GROUPS, "kindle"))).toContain("/channel/kindle");
  expect(filterNav(NAV_GROUPS, "存在しないメニュー")).toEqual([]);
  expect(filterNav(NAV_GROUPS, "  ")).toBe(NAV_GROUPS);
});
