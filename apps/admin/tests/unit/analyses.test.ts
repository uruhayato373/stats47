import { afterEach, describe, expect, it, vi } from "vitest";

import { datasetDir } from "../../../../config/datasets.mjs";
import {
  filterAnalyses,
  isSafeFileName,
  lookupTasks,
  parseAnalysis,
  rewriteBodyLinks,
  sortAnalyses,
  type PlaceSource,
} from "@/lib/analyses";
import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

const GOOD = `---
title: 地域比較の分析
date: 2026-12-18
domain: data
author: Codex
tasks: [AAA-01, BBB-CC-02]
---

# 本文
地図で比較する。[前回](2026-12-16-x.md) [外](https://example.com) [秘密](../../../etc/passwd)
`;

const place = (layer: string, line: number) => ({ layer, layerLabel: layer, path: `.claude/todo/${layer}.md`, line });

describe("parseAnalysis", () => {
  it("正しい frontmatter から題名・領域・原票 ID と本文を取り出す", () => {
    const r = parseAnalysis("a.md", GOOD);
    expect(r).toMatchObject({ title: "地域比較の分析", date: "2026-12-18", domain: "data", tasks: ["AAA-01", "BBB-CC-02"], problems: [] });
    expect(r.body.startsWith("\n# 本文")).toBe(true);
  });

  it("frontmatter が無い記録は空に見せず不備にする", () => {
    const r = parseAnalysis("b.md", "# 本文だけ");
    expect(r.problems.length).toBeGreaterThan(0);
    expect(r.body).toBe("# 本文だけ");
  });

  it("閉じていない frontmatter を不備にする", () => {
    expect(parseAnalysis("b.md", "---\ntitle: x\n本文").problems[0]).toContain("frontmatter");
  });

  it("不正な入力 (配列でない tasks・ID の形が違う値・日付の形・重複) をそれぞれ不備にする", () => {
    const bad = `---\ntitle: t\ndate: 2026/12/18\ndomain: data\ntasks: AAA-01\n---\n`;
    expect(parseAnalysis("c.md", bad).problems.join("|")).toMatch(/date が YYYY-MM-DD でない.*tasks が配列でない/);
    const ids = parseAnalysis("c.md", `---\ntitle: t\ndate: 2026-12-18\ndomain: d\ntasks: [aaa, X-1, X-1]\n---\n`);
    expect(ids.problems.join("|")).toMatch(/原票 ID でない値: aaa/);
    expect(ids.problems.join("|")).toMatch(/重複: X-1/);
    expect(ids.tasks).toEqual(["X-1"]);
  });

  it("tasks が無い・title が無い記録を不備にし、YAML の箇条書きの tasks も読む", () => {
    expect(parseAnalysis("d.md", `---\ndate: 2026-12-18\ndomain: d\n---\n`).problems).toEqual(expect.arrayContaining(["title が無い", "tasks が無い"]));
    const list = parseAnalysis("d.md", `---\ntitle: t\ndate: 2026-12-18\ndomain: d\ntasks:\n  - AA-01\n  - BB-02\n---\n`);
    expect(list.tasks).toEqual(["AA-01", "BB-02"]);
    expect(list.problems).toEqual([]);
  });
});

describe("lookupTasks", () => {
  const src: PlaceSource = {
    places: [
      { id: "AAA-01", place: place("backlog", 10) },
      { id: "MOVED-01", place: place("annual", 5) },
      { id: "DUP-01", place: place("backlog", 20) },
      { id: "DUP-01", place: place("improvements", 7) },
      { id: null, place: place("weekly", 1) },
    ],
  };

  it("所在・移動先・同名 ID の全所在を返し、見つからない ID を見つからないままにする", () => {
    const [a, m, d, none] = lookupTasks(["AAA-01", "MOVED-01", "DUP-01", "GONE-01"], src);
    expect(a).toMatchObject({ state: "found", duplicate: false });
    expect(m).toMatchObject({ state: "found", places: [{ layer: "annual", line: 5 }] });
    expect(d).toMatchObject({ state: "found", duplicate: true });
    expect(d.state === "found" && d.places.map((p) => p.layer)).toEqual(["backlog", "improvements"]);
    expect(none).toEqual({ id: "GONE-01", state: "not-found" });
  });

  it("台帳が読めないときは見つからないと言わず判定不可にする", () => {
    expect(lookupTasks(["AAA-01"], { error: "boom", places: [] })).toEqual([{ id: "AAA-01", state: "unknown", reason: "boom" }]);
  });
});

describe("検索・並び・リンク", () => {
  const a = parseAnalysis("a.md", GOOD);
  const b = parseAnalysis("b.md", `---\ntitle: 検索の分析\ndate: 2026-12-16\ndomain: site\ntasks: [GSC-01]\n---\n本文にサイトマップ`);
  it("題名・本文・原票 ID と領域で絞り込み、空白区切りは AND", () => {
    expect(filterAnalyses([a, b], { q: "gsc-01" }).map((r) => r.file)).toEqual(["b.md"]);
    expect(filterAnalyses([a, b], { q: "サイトマップ" }).map((r) => r.file)).toEqual(["b.md"]);
    expect(filterAnalyses([a, b], { q: "地図 比較" }).map((r) => r.file)).toEqual(["a.md"]);
    expect(filterAnalyses([a, b], { q: "地図 サイトマップ" })).toEqual([]);
    expect(filterAnalyses([a, b], { domain: "site" }).map((r) => r.file)).toEqual(["b.md"]);
  });
  it("新しい日付が先で、不備の記録も落とさない", () => {
    const broken = parseAnalysis("z.md", "no");
    expect(sortAnalyses([b, broken, a]).map((r) => r.file)).toEqual(["a.md", "b.md", "z.md"]);
  });
  it("既知の記録へのリンクだけを画面内の URL にし、他の相対パスは文字だけ残す", () => {
    const out = rewriteBodyLinks(GOOD, ["2026-12-16-x.md"], "/plan/reviews/analyses");
    expect(out).toContain("[前回](/plan/reviews/analyses?f=2026-12-16-x.md)");
    expect(out).toContain("[外](https://example.com)");
    expect(out).not.toContain("passwd");
    expect(out).toContain("秘密");
  });
  it("ファイル名は .md の単純な名前だけ許す", () => {
    expect(isSafeFileName("2026-12-18-regional-coverage.md")).toBe(true);
    for (const n of ["../a.md", "a/b.md", "a.txt", "..md", ".env.md", "a..b.md"]) expect(isSafeFileName(n)).toBe(false);
  });
});

describe("server (listAnalyses / taskPlaceSource)", () => {
  let root: string;
  afterEach(() => {
    if (root) cleanupFixtureRoot(root);
    delete process.env.STATS47_PROJECT_ROOT;
  });
  async function load(files: Record<string, string>, todo: Record<string, string>) {
    const dir = datasetDir("business.analyses");
    root = makeFixtureRoot({ todoFiles: todo, stateFiles: Object.fromEntries(Object.entries(files).map(([k, v]) => [`${dir}/${k}`, v])) });
    process.env.STATS47_PROJECT_ROOT = root;
    vi.resetModules();
    return import("@/lib/server/analyses");
  }

  it("置き場の .md を全件読み、壊れた記録も不備つきで一覧に残す。ファイルを足すと増える", async () => {
    const m = await load({ "2026-12-18-a.md": GOOD, "2026-12-17-b.md": "壊れた", "note.txt": "x" }, {});
    const { records } = m.listAnalyses();
    expect(records.map((r) => r.file).sort()).toEqual(["2026-12-17-b.md", "2026-12-18-a.md"]);
    expect(records.find((r) => r.file === "2026-12-17-b.md")!.problems.length).toBeGreaterThan(0);
  });

  it("置き場が無いときは空の一覧でなくエラーを返す", async () => {
    const m = await load({}, {});
    const fs = await import("node:fs");
    fs.rmSync(`${root}/${datasetDir("business.analyses")}`, { recursive: true, force: true });
    const r = m.listAnalyses();
    expect(r.error).toBeTruthy();
  });

  it("実物の台帳パーサで backlog と improvements の所在を引き、同名 ID は両方返す", async () => {
    const backlog = `---\ntitle: b\ntype: backlog\nstatus: active\nupdated: 2026-12-18\n---\n\n## 🔴 高\n\n### [AAA-01] 一\nタグ: [実行:対話]\n`;
    const imp = `---\ntitle: i\ntype: improvement-backlog\nstatus: active\nupdated: 2026-12-18\n---\n\n## Tier 1 (P0/P1)\n\n| ID | タイトル | Status | Due | Owner | Metric |\n|---|---|---|---|---|---|\n| AAA-01 | 同名 | pending | 2026-12-30 | claude | gsc |\n`;
    const m = await load({}, { "backlog.md": backlog, "improvements.md": imp });
    const found = lookupTasks(["AAA-01", "NONE-01"], m.taskPlaceSource());
    expect(found[0]).toMatchObject({ state: "found", duplicate: true });
    expect(found[0].state === "found" && found[0].places.map((p) => p.layer).sort()).toEqual(["backlog", "improvements"]);
    expect(found[1].state).toBe("not-found");
  });
});
