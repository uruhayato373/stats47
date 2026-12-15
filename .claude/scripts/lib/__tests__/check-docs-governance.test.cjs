"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const {
  acceptedWeeklyPlanWeeks,
  fixImplementationPlanIndex,
  inspectRepository,
  isIsoDate,
  isoWeek,
  loadConfig,
  parseFrontmatter,
} = require("../check-docs-governance.cjs");

function write(root, file, content) {
  const absolute = path.join(root, file);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, content);
}

function markdown({ title, type, status = "active", updated = "2026-07-30", extra = "", body = "" }) {
  return `---
title: ${title}
type: ${type}
status: ${status}
updated: ${updated}
${extra}---

# ${title}

${body}
`;
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "stats47-docs-governance-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const config = {
    version: 1,
    policyDocument: ".claude/rules/docs-vs-issues.md",
    sharedAgentInstructions: { canonical: "CLAUDE.md", mirrors: ["AGENTS.md"] },
    requiredReferences: [],
    topLevel: {
      allowedFiles: ["docs/INDEX.md"],
      allowedDirectories: ["docs/00", "docs/01", "docs/02", ".claude/todo"],
    },
    fixedDirectories: {
      "docs/00": ["01_project.md"],
      "docs/01": ["01_architecture.md"],
      ".claude/todo": ["backlog.md", "improvements.md", "monthly.md", "weekly.md"],
    },
    governedDirectories: ["docs/00", "docs/01", "docs/02", ".claude/todo"],
    flatDirectories: ["docs/00", "docs/01", "docs/02", ".claude/todo"],
    frontmatter: {
      requiredFields: ["title", "type", "status", "updated"],
      allowedStatuses: ["active", "adopted", "draft", "in-progress"],
      inactiveStatuses: ["archived", "completed", "deprecated", "obsolete", "retired", "superseded"],
    },
    naming: {
      implementationPlanPattern: "^(?:00_INDEX|[0-9]{2}_.+)\\.md$",
      datedFilePattern: "(?:^|[-_])[0-9]{4}-[0-9]{2}(?:-[0-9]{2})?(?:[-_]|\\.)",
      forbiddenDirectoryNames: ["review", "reviews", "archive", "04_レビュー"],
      forbiddenFileTerms: ["レビュー", "review", "handoff"],
    },
    contentRootsExcludedFromGovernedNaming: [],
    freshness: [{ pathPrefix: "docs/", maxAgeDays: 365 }],
    implementationPlans: {
      directory: "docs/02",
      index: "docs/02/00_INDEX.md",
      generatedBlockStart: "<!-- docs-governance:active-plans:start -->",
      generatedBlockEnd: "<!-- docs-governance:active-plans:end -->",
      requiredRelatedBacklog: true,
    },
    todo: {
      monthFile: ".claude/todo/monthly.md",
      weekFile: ".claude/todo/weekly.md",
      files: [".claude/todo/improvements.md", ".claude/todo/backlog.md"],
      idPattern: "^[A-Z0-9]+(?:-[A-Z0-9]+)+$",
      allowedImprovementStatuses: ["pending", "in-progress", "effect/pending"],
    },
  };

  write(root, "CLAUDE.md", "shared instructions\n");
  fs.symlinkSync("CLAUDE.md", path.join(root, "AGENTS.md"));
  write(root, "docs/INDEX.md", "# docs\n");
  write(root, "docs/00/01_project.md", markdown({
    title: "Project",
    type: "strategy",
  }));
  write(root, "docs/01/01_architecture.md", markdown({
    title: "Architecture",
    type: "technical-design",
    status: "adopted",
  }));
  write(root, ".claude/todo/improvements.md", markdown({
    title: "Improvements",
    type: "improvement-backlog",
    body: `| ID | タイトル | Status | Due | Owner | Metric |
|---|---|---|---|---|---|
| DOCS-IMPROVE-01 | Improve docs | pending | 2026-08-30 | claude | docs |`,
  }));
  write(root, ".claude/todo/monthly.md", markdown({
    title: "Monthly",
    type: "monthly-plan",
    body: "今月は `DOCS-FEATURE-01` を扱う。",
  }));
  write(root, ".claude/todo/weekly.md", markdown({
    title: "Weekly",
    type: "weekly-plan",
    body: "今週は `DOCS-FEATURE-01` を扱う。",
  }));
  // v3-unified カード構文 (backlog-lib)。全カードにタグを付けると warning ゼロで通る
  write(root, ".claude/todo/backlog.md", markdown({
    title: "Backlog",
    type: "backlog",
    body: `## 🔴 高

### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [種類:改善] [実行:sweep] [起票:2026-07-01]

- **次**: checkerを実装する。
- **完了条件**: testが通る。

## 🟢 低

### [DOCS-INDICATOR-01] Indicator
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-07-01]

- **trigger**: 必要になったとき。`,
  }));
  write(root, "docs/02/00_INDEX.md", markdown({
    title: "Plan index",
    type: "index",
    body: `## 🟢 領域別の実行計画（active）

<!-- docs-governance:active-plans:start -->
stale
<!-- docs-governance:active-plans:end -->

## 関連`,
  }));
  write(root, "docs/02/42_plan.md", markdown({
    title: "Plan",
    type: "implementation-spec",
    status: "in-progress",
    extra: "related_backlog: DOCS-FEATURE-01\n",
  }));
  fixImplementationPlanIndex(root, config);
  return { root, config };
}

test("compliant repository passes without findings", (t) => {
  const { root, config } = fixture(t);
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
  assert.equal(report.todoDefinitions, 3);
  assert.equal(report.implementationPlans, 1);
});

test("fixed directory growth, missing frontmatter and inactive docs fail", (t) => {
  const { root, config } = fixture(t);
  write(root, "docs/00/02_extra.md", "# extra\n");
  write(root, "docs/01/01_architecture.md", markdown({
    title: "Architecture",
    type: "technical-design",
    status: "superseded",
  }));
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const codes = new Set(report.errors.map((item) => item.code));
  assert.ok(codes.has("DG012"));
  assert.ok(codes.has("DG020"));
  assert.ok(codes.has("DG022"));
});

test("duplicate ids / out-of-vocab tags / orphan headings / unknown keys are rejected", (t) => {
  const { root, config } = fixture(t);
  write(root, ".claude/todo/backlog.md", markdown({
    title: "Backlog",
    type: "backlog",
    body: `### [ORPHAN-CARD-01] tierセクション外 (カードにならない)

## 🔴 高

### [DOCS-IMPROVE-01] improvements 側と重複する ID
タグ: [収益化] [種類:謎の種類] [実行:sweep]

### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [謎キー:値] [実行:ふしぎ]

- **次**: checkerを実装する。`,
  }));
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const codes = new Set(report.errors.map((item) => item.code));
  assert.ok(codes.has("DG055"), "orphan 見出し");
  assert.ok(codes.has("DG056"), "未知タグキー");
  assert.ok(codes.has("DG057"), "語彙外の 種類/実行");
  assert.ok(codes.has("DG060"), "TODO ID 重複");
});

test("recurring cards stay out of backlog and plan files cannot copy card syntax", (t) => {
  const { root, config } = fixture(t);
  write(root, ".claude/todo/backlog.md", markdown({
    title: "Backlog",
    type: "backlog",
    body: `## 🔴 高

### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [種類:改善] [実行:sweep]

### [DOCS-PERIODIC-01] Weekly check
タグ: [エージェント・SSOT] [種類:定期] [実行:機械]`,
  }));
  write(root, ".claude/todo/weekly.md", markdown({
    title: "Weekly",
    type: "weekly-plan",
    body: `### [DOCS-PERIODIC-01] Weekly check
タグ: [エージェント・SSOT] [種類:定期] [実行:機械]`,
  }));

  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const codes = new Set(report.errors.map((item) => item.code));
  assert.ok(codes.has("DG061"), "定期カードのbacklog混入");
  assert.ok(codes.has("DG062"), "週次・月次へのカード複製");
});

test("--fix target regenerates only the implementation plan block", (t) => {
  const { root, config } = fixture(t);
  const index = path.join(root, "docs/02/00_INDEX.md");
  const before = fs.readFileSync(index, "utf8");
  fs.writeFileSync(index, before.replace("| [`42_plan.md`]", "| stale |"), "utf8");
  assert.equal(fixImplementationPlanIndex(root, config), true);
  const after = fs.readFileSync(index, "utf8");
  assert.match(after, /\[`42_plan\.md`\]/);
  assert.match(after, /## 関連/);
  assert.equal(fixImplementationPlanIndex(root, config), false);
});

test("frontmatter parser and ISO week are deterministic", () => {
  const parsed = parseFrontmatter("---\ntitle: X\nstatus: active\n---\n# X\n");
  assert.equal(parsed.values.title, "X");
  assert.equal(parsed.values.status, "active");
  assert.equal(isIsoDate("2026-07-30"), true);
  assert.equal(isIsoDate("2026-02-30"), false);
  assert.equal(isoWeek("2026-07-30"), "2026-W31");
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-09-20"), ["2026-W38", "2026-W39"]);
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-09-21"), ["2026-W39"]);
});

test("週次計画の受け付け週はレビューの期限検査と同じ正本 (review-wiring.json) に従う", (t) => {
  // 本物の正本は土曜から来週分を許す (2026-10-10〜。土曜にレビューと来週の計画を書く)
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-10-10"), ["2026-W41", "2026-W42"]);
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-10-09"), ["2026-W41"]);
  // 正本の無いリポジトリは既定 (日曜からだけ来週分)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dg032-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-10-10", root), ["2026-W41"]);
  assert.deepEqual(acceptedWeeklyPlanWeeks("2026-10-11", root), ["2026-W41", "2026-W42"]);
});

test("日曜に先行作成した翌週計画はDG032にしない", (t) => {
  const { root, config } = fixture(t);
  write(root, ".claude/todo/weekly.md", markdown({
    title: "Weekly",
    type: "weekly-plan",
    extra: "week: 2026-W39\n",
    body: "今週は `DOCS-FEATURE-01` を扱う。",
  }));

  const sunday = inspectRepository({ root, config, now: "2026-09-20" });
  assert.equal(sunday.warnings.some((item) => item.code === "DG032"), false);

  const priorSaturday = inspectRepository({ root, config, now: "2026-09-19" });
  assert.equal(priorSaturday.warnings.some((item) => item.code === "DG032"), true);
});

test("missing fixed directory, forbidden nested archive and malformed improvement row fail", (t) => {
  const { root, config } = fixture(t);
  fs.rmSync(path.join(root, "docs/01"), { recursive: true });
  config.topLevel.allowedDirectories.push("docs/content");
  config.contentRootsExcludedFromGovernedNaming.push("docs/content");
  write(root, "docs/content/archive/result.json", "{}\n");
  write(root, ".claude/todo/improvements.md", markdown({
    title: "Improvements",
    type: "improvement-backlog",
    body: `| ID | タイトル | Status | Due | Owner | Metric |
|---|---|---|---|---|---|
| DOCS-IMPROVE-01 | Improve docs | pending | 2026-02-30 | claude |`,
  }));
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const codes = new Set(report.errors.map((item) => item.code));
  assert.ok(codes.has("DG013"));
  assert.ok(codes.has("DG015"));
  assert.ok(codes.has("DG049"));
});

// ── DG003: mirror (AGENTS.md) の同一性判定 ──────────────────────────
// Windows の core.symlinks=false なチェックアウトでは git が symlink を
// 「リンク先パス 1 行の通常ファイル」として展開する。これを誤検知すると
// Windows から文書を触るたびに DG003 が上がり続ける (2026-08-04 実測)。

test("materialized symlink (Windows checkout) is accepted as mirror", (t) => {
  const { root, config } = fixture(t);
  const mirror = path.join(root, "AGENTS.md");
  fs.rmSync(mirror, { force: true });
  fs.writeFileSync(mirror, "CLAUDE.md", "utf8"); // git が symlink を展開した形
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.equal(
    report.errors.filter((item) => item.code === "DG003").length,
    0,
    "実体が canonical に解決するので同一とみなす",
  );
});

test("drifted mirror copy is still rejected", (t) => {
  const { root, config } = fixture(t);
  const mirror = path.join(root, "AGENTS.md");
  fs.rmSync(mirror, { force: true });
  fs.writeFileSync(mirror, "shared instructions\nSTALE COPY\n", "utf8");
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.equal(
    report.errors.filter((item) => item.code === "DG003").length,
    1,
    "本物のドリフトは従来どおり検出する",
  );
});

test("mirror pointing somewhere other than canonical is rejected", (t) => {
  const { root, config } = fixture(t);
  const mirror = path.join(root, "AGENTS.md");
  fs.rmSync(mirror, { force: true });
  fs.writeFileSync(mirror, "docs/INDEX.md", "utf8"); // 解決するが canonical ではない
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.equal(
    report.errors.filter((item) => item.code === "DG003").length,
    1,
    "canonical 以外を指すパスは通さない",
  );
});

// ---- DG070-072: 常時読み込み量と paths: 条件付き rule (2026-09-08) ----

function alwaysLoadedFixture(t) {
  const { root, config } = fixture(t);
  config.alwaysLoadedInstructions = {
    entryFile: "CLAUDE.md",
    rulesDir: ".claude/rules",
    maxEntryLines: 200,
    maxTotalLines: 600,
  };
  write(root, "CLAUDE.md", [
    "# project",
    "",
    "| ルール | 適用場面 |",
    "|---|---|",
    "| `core-judgment.md` | 常時 |",
    "| `blog-standards.md` | docs/21 を読んだとき |",
    "",
  ].join("\n"));
  fs.unlinkSync(path.join(root, "AGENTS.md"));
  fs.symlinkSync("CLAUDE.md", path.join(root, "AGENTS.md"));
  write(root, ".claude/rules/core-judgment.md", "# core\n\nalways loaded\n");
  fs.mkdirSync(path.join(root, "docs/21"), { recursive: true });
  fs.mkdirSync(path.join(root, ".claude/skills/blog"), { recursive: true });
  write(root, ".claude/rules/blog-standards.md", [
    "---",
    "paths:",
    '  - "docs/21/**"',
    '  - ".claude/{skills/blog,scripts/blog}/**"',
    "---",
    "# blog",
    "",
    "scoped",
    "",
  ].join("\n"));
  fs.mkdirSync(path.join(root, ".claude/scripts/blog"), { recursive: true });
  return { root, config };
}

test("paths-scoped rules and a small always-loaded set pass DG070-072", (t) => {
  const { root, config } = alwaysLoadedFixture(t);
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const codes = report.errors.map((item) => item.code).filter((code) => /^DG07/.test(code));
  assert.deepEqual(codes, []);
});

test("DG070 fires when always-loaded lines exceed the budget by one line", (t) => {
  const { root, config } = alwaysLoadedFixture(t);
  // CLAUDE.md 6 行 + core 3 行 = 9 行が現状 (wc -l と同じ数え方)。上限を 8 にすると 1 行超過で発火する
  config.alwaysLoadedInstructions.maxTotalLines = 8;
  const over = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(over.errors.some((item) => item.code === "DG070" && /合計が 9 行/.test(item.message)));
  // 上限ちょうど (9) では発火しない = 境界の固定
  config.alwaysLoadedInstructions.maxTotalLines = 9;
  const exact = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(!exact.errors.some((item) => item.code === "DG070"));
  // 入口単体の上限も同じ code (入口は 6 行なので 5 で発火)
  config.alwaysLoadedInstructions.maxTotalLines = 600;
  config.alwaysLoadedInstructions.maxEntryLines = 5;
  const entry = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(entry.errors.some((item) => item.code === "DG070" && item.file === "CLAUDE.md"));
});

test("DG071 fires when a paths: glob points at a directory that does not exist", (t) => {
  const { root, config } = alwaysLoadedFixture(t);
  write(root, ".claude/rules/blog-standards.md", [
    "---",
    "paths:",
    '  - "docs/21/**"',
    '  - "docs/99_nonexistent/**"',
    "---",
    "# blog",
    "",
  ].join("\n"));
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const hit = report.errors.find((item) => item.code === "DG071");
  assert.ok(hit, "DG071 expected");
  assert.match(hit.message, /docs\/99_nonexistent/);
  // 空の paths: (inline) も不正
  write(root, ".claude/rules/blog-standards.md", "---\npaths: docs/21/**\n---\n# blog\n");
  const inline = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(inline.errors.some((item) => item.code === "DG071" && /文字列 list/.test(item.message)));
});

test("DG072 fires when a rule is missing from CLAUDE.md or CLAUDE.md names a missing rule", (t) => {
  const { root, config } = alwaysLoadedFixture(t);
  write(root, ".claude/rules/orphan-standards.md", "---\npaths:\n  - \"docs/21/**\"\n---\n# orphan\n");
  const orphan = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(orphan.errors.some((item) => item.code === "DG072" && /orphan-standards\.md/.test(item.file)));
  fs.unlinkSync(path.join(root, ".claude/rules/orphan-standards.md"));
  write(root, "CLAUDE.md", "# project\n\n| `core-judgment.md` | `blog-standards.md` | `ghost-standards.md` |\n");
  const ghost = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(ghost.errors.some((item) => item.code === "DG072" && /ghost-standards\.md/.test(item.message)));
});

test("DG072 は rules の一覧 (docs-vs-issues.md) からの参照も数え、一覧が指す実在しない rule も止める", (t) => {
  // ALWAYS-LOADED-TRIM-01: rules の表を常時読み込みの CLAUDE.md から paths: 付きの docs-vs-issues.md へ移した
  const { root, config } = alwaysLoadedFixture(t);
  write(root, "CLAUDE.md", "# project\n\n常時は `core-judgment.md`。一覧は `docs-vs-issues.md`。\n");
  write(root, ".claude/rules/docs-vs-issues.md", "---\npaths:\n  - \"docs/21/**\"\n---\n# docs\n\n| `blog-standards.md` | docs/21 |\n");
  const listed = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(!listed.errors.some((item) => item.code === "DG072"), JSON.stringify(listed.errors));
  write(root, ".claude/rules/docs-vs-issues.md", "---\npaths:\n  - \"docs/21/**\"\n---\n# docs\n\n| `ghost-standards.md` | x |\n");
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(report.errors.some((item) => item.code === "DG072" && item.file === ".claude/rules/docs-vs-issues.md" && /ghost-standards\.md/.test(item.message)));
  assert.ok(report.errors.some((item) => item.code === "DG072" && /blog-standards\.md/.test(item.file)), "一覧から外れた rule は止まる");
});

test("related_backlog はカードの見出しで判定し、本文の言及だけでは通さない", (t) => {
  const { root, config } = fixture(t);
  const backlogPath = path.join(root, ".claude/todo/backlog.md");
  const original = fs.readFileSync(backlogPath, "utf8");
  // 見出しを消し、本文の言及だけを残す
  fs.writeFileSync(backlogPath, original.replace("### [DOCS-FEATURE-01] Checker", "### [DOCS-OTHER-01] Checker\n\n前身は `DOCS-FEATURE-01`。"));
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(report.errors.some((item) => item.code === "DG042"), "本文の言及だけなら DG042 で落ちる");
  fs.writeFileSync(backlogPath, original);
  assert.ok(!inspectRepository({ root, config, now: "2026-07-30" }).errors.some((item) => item.code === "DG042"), "見出しがあれば通る");
});

test("backlog が 1 ファイルの上限に近づいたら DG085 で知らせ、余裕があるうちは出さない", (t) => {
  const { root, config } = fixture(t);
  const backlogBytes = Buffer.byteLength(fs.readFileSync(path.join(root, ".claude/todo/backlog.md"), "utf8"));
  const withBudget = (maxFileBytes) => ({
    ...config,
    todo: { ...config.todo, sizeBudget: { maxFileBytes, warnFileRatio: 0.9, maxCardBytes: 100000 } },
  });

  // 上限の 9 割を超えている (上限をファイルの大きさちょうどにする)
  const near = inspectRepository({ root, config: withBudget(backlogBytes), now: "2026-07-30" });
  const warning = near.warnings.find((item) => item.code === "DG085");
  assert.ok(warning, "上限に近いのに警告が出ない");
  assert.match(warning.message, new RegExp(`${backlogBytes} バイト`));

  // 上限がじゅうぶん大きければ出ない
  const far = inspectRepository({ root, config: withBudget(backlogBytes * 10), now: "2026-07-30" });
  assert.ok(!far.warnings.some((item) => item.code === "DG085"), "余裕があるのに警告が出た");

  // 契約に大きさの予算が無いリポジトリでは検査しない
  const none = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(!none.warnings.some((item) => item.code === "DG085" || item.code === "DG086"));
});

test("経緯を溜めて大きくなったカードを DG086 で名指しし、小さいカードは数えない", (t) => {
  const { root, config } = fixture(t);
  const backlogPath = path.join(root, ".claude/todo/backlog.md");
  const original = fs.readFileSync(backlogPath, "utf8");
  const budget = { ...config, todo: { ...config.todo, sizeBudget: { maxFileBytes: 10 ** 9, warnFileRatio: 0.9, maxCardBytes: 400 } } };

  assert.ok(!inspectRepository({ root, config: budget, now: "2026-07-30" }).warnings.some((item) => item.code === "DG086"));

  // DOCS-FEATURE-01 にだけ長い経緯を足す
  const log = Array.from({ length: 12 }, (_, i) => `- **進み (2026-07-${String(i + 1).padStart(2, "0")})**: 経緯の記録を本文に書き足した。`).join("\n");
  fs.writeFileSync(backlogPath, original.replace("- **完了条件**: testが通る。", `- **完了条件**: testが通る。\n${log}`));
  const report = inspectRepository({ root, config: budget, now: "2026-07-30" });
  const warning = report.warnings.find((item) => item.code === "DG086");
  assert.ok(warning, "大きいカードがあるのに警告が出ない");
  assert.match(warning.message, /カード 1 枚/);
  assert.match(warning.message, /DOCS-FEATURE-01/);
  assert.doesNotMatch(warning.message, /DOCS-INDICATOR-01/);
});

// ── 検査の外に溜まる置き場 (DG087〜089。2026-11-14 DOCS-GOVERNANCE-GAPS-01) ──
const PLACEMENT = {
  nestedAgentDirectories: { parents: ["apps", "packages"], name: ".claude" },
  scriptsRoot: { directory: ".claude/scripts", allowedFiles: ["tsconfig.json"] },
  codeAdjacentDocs: { roots: ["apps", "packages"], allowedUppercaseNames: ["README.md", "AGENTS.md", "CLAUDE.md"] },
};

function placementFixture(t) {
  const { root, config } = fixture(t);
  write(root, ".claude/scripts/tsconfig.json", "{}\n");
  write(root, ".claude/scripts/lib/tool.cjs", "// 領域のディレクトリの中は問わない\n");
  write(root, "apps/web/README.md", "# web\n");
  write(root, "apps/web/AGENTS.md", "# agents\n");
  write(root, "packages/kindle/manuscripts/00-intro.md", "# 原稿は設計文書ではない\n");
  return { root, config: { ...config, placement: PLACEMENT } };
}

test("置き場の契約どおりのリポジトリは DG087〜089 を出さず、契約が無いリポジトリでは検査しない", (t) => {
  const { root, config } = placementFixture(t);
  const codes = (report) => report.findings.map((item) => item.code).filter((code) => /^DG08[789]$/.test(code));
  assert.deepEqual(codes(inspectRepository({ root, config, now: "2026-07-30" })), []);

  write(root, "apps/web/.claude/notes.md", "# 契約が無ければ見ない\n");
  const { placement: _placement, ...withoutPlacement } = config;
  assert.deepEqual(codes(inspectRepository({ root, config: withoutPlacement, now: "2026-07-30" })), []);
});

test("[mutation] apps/*/.claude/ にファイルを置くと DG087 で落ちる", (t) => {
  const { root, config } = placementFixture(t);
  write(root, "apps/web/.claude/skills/local/SKILL.md", "# アプリの下に置いた手順\n");
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const hit = report.errors.filter((item) => item.code === "DG087");
  assert.deepEqual(hit.map((item) => item.file), ["apps/web/.claude/skills/local/SKILL.md"]);
});

test("[mutation] .claude/scripts/ の直下に新しいファイルを置くと DG088 で落ち、消したファイルの行が残っても落ちる", (t) => {
  const { root, config } = placementFixture(t);
  write(root, ".claude/scripts/one-off.mjs", "// 領域のディレクトリに入れていない\n");
  const added = inspectRepository({ root, config, now: "2026-07-30" }).errors.filter((item) => item.code === "DG088");
  assert.deepEqual(added.map((item) => item.file), [".claude/scripts/one-off.mjs"]);

  fs.rmSync(path.join(root, ".claude/scripts/one-off.mjs"));
  fs.rmSync(path.join(root, ".claude/scripts/tsconfig.json"));
  const stale = inspectRepository({ root, config, now: "2026-07-30" }).errors.filter((item) => item.code === "DG088");
  assert.deepEqual(stale.map((item) => item.file), [".claude/scripts/tsconfig.json"]);
  assert.match(stale[0].message, /行も消す/);
});

test("[mutation] apps/・packages/ に README 以外の大文字名の Markdown (設計文書・計画・修正メモ) を置くと DG089 で落ちる", (t) => {
  const { root, config } = placementFixture(t);
  write(root, "packages/database/SCHEMA.md", "# 型の写し\n");
  write(root, "apps/web/src/features/ranking/DARK_MODE_FIX.md", "# 済んだ修正の記録\n");
  write(root, "apps/web/node_modules/dep/CHANGELOG.md", "# 依存の中は見ない\n");
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  const hit = report.errors.filter((item) => item.code === "DG089").map((item) => item.file).sort();
  assert.deepEqual(hit, ["apps/web/src/features/ranking/DARK_MODE_FIX.md", "packages/database/SCHEMA.md"]);
});

test("実リポジトリの機械契約が置き場の 3 検査を宣言している", () => {
  const real = loadConfig(path.resolve(__dirname, "..", "..", "..", ".."));
  assert.deepEqual(real.placement.nestedAgentDirectories, { parents: ["apps", "packages"], name: ".claude" });
  assert.equal(real.placement.scriptsRoot.directory, ".claude/scripts");
  // 直下に残してよいのは型検査の設定だけ。スクリプトは <領域>/ に置く (2026-11-14 に setup-memory-symlink.mjs を lib/ へ移した)
  assert.deepEqual(real.placement.scriptsRoot.allowedFiles, ["tsconfig.checkjs.json", "tsconfig.json"]);
  assert.deepEqual(real.placement.codeAdjacentDocs.roots, ["apps", "packages"]);
});

// ── 待ちの理由・年間計画・誰も持っていないカード (DG090〜DG093、2026-11-14)。
// 意図: 「時期待ち」「観測待ち」のカードが backlog に混ざると、いつ再開するかが機械で読めず、
// 月次・週次計画が期日で引けない。置き場 (年間計画・改善) と期日を検査で守らせる。
function withAnnual(config, extra = {}) {
  return {
    ...config,
    fixedDirectoriesOptional: { ".claude/todo": ["annual.md"] },
    todo: { ...config.todo, annual: { file: ".claude/todo/annual.md", type: "annual-plan" }, ...extra },
  };
}

function backlogWith(root, cards) {
  write(root, ".claude/todo/backlog.md", markdown({ title: "Backlog", type: "backlog", body: `## 🔴 高\n\n${cards}` }));
}

const pick = (report, code) => report.findings.filter((item) => item.code === code);

test("DG090: [待ち:時期]・[待ち:観測] は既定で warning、config で error に上げられる", (t) => {
  const { root, config } = fixture(t);
  backlogWith(root, `### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:時期] [待ち:承認] [期日:2026-12-01]

### [DOCS-OBSERVE-01] Observe
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:観測] [期日:2026-12-01]

### [DOCS-APPROVE-01] Approve
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:承認] [待ち:ログイン]`);
  const warn = pick(inspectRepository({ root, config: withAnnual(config), now: "2026-07-30" }), "DG090");
  assert.deepEqual(warn.map((item) => item.level), ["warning", "warning"]);
  assert.match(warn.map((item) => item.message).join("\n"), /DOCS-FEATURE-01は\[待ち:時期\][\s\S]*annual\.md/);
  assert.match(warn.map((item) => item.message).join("\n"), /DOCS-OBSERVE-01は\[待ち:観測\][\s\S]*improvements\.md/);
  const strict = inspectRepository({ root, config: withAnnual(config, { waitPlacement: { severity: "error" } }), now: "2026-07-30" });
  assert.deepEqual(pick(strict, "DG090").map((item) => item.level), ["error", "error"]);
  const broken = inspectRepository({ root, config: withAnnual(config, { waitPlacement: { severity: "loud" } }), now: "2026-07-30" });
  assert.ok(broken.errors.some((item) => item.code === "DG090" && /warning \/ error/.test(item.message)), "語彙外の重さは設定の誤り");
});

test("DG091: [待ち:時期]・[待ち:観測] なのに期日が無い (読めない) カードは error。承認待ちは期日不要", (t) => {
  const { root, config } = fixture(t);
  backlogWith(root, `### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:時期]

### [DOCS-OBSERVE-01] Observe
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:観測] [期日:2026-02-30]

### [DOCS-APPROVE-01] Approve
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [待ち:承認]`);
  const errors = pick(inspectRepository({ root, config, now: "2026-07-30" }), "DG091");
  assert.deepEqual(errors.map((item) => [item.level, item.message.split("は")[0]]), [
    ["error", "DOCS-FEATURE-01"],
    ["error", "DOCS-OBSERVE-01"],
  ]);
});

test("[待ち:X] の語彙外の値は DG057 error", (t) => {
  const { root, config } = fixture(t);
  backlogWith(root, `### [DOCS-FEATURE-01] Checker
タグ: [エージェント・SSOT] [種類:改善] [実行:sweep] [待ち:そのうち]`);
  const report = inspectRepository({ root, config, now: "2026-07-30" });
  assert.ok(report.errors.some((item) => item.code === "DG057" && /待ちが語彙外: そのうち/.test(item.message)));
});

const ANNUAL_OK = `## 2026-12

### [DOCS-ANNUAL-01] 年末の作業
タグ: [収益化] [種類:制作] [実行:対話] [待ち:時期] [期日:2026-12-20]`;

test("年間計画: 無い間は黙って通り、置けば固定構成の一員として通る", (t) => {
  const { root, config } = fixture(t);
  const absent = inspectRepository({ root, config: withAnnual(config), now: "2026-07-30" });
  assert.deepEqual([...absent.errors, ...absent.warnings], []);
  write(root, ".claude/todo/annual.md", markdown({ title: "Annual", type: "annual-plan", body: ANNUAL_OK }));
  const present = inspectRepository({ root, config: withAnnual(config), now: "2026-07-30" });
  assert.deepEqual([...present.errors, ...present.warnings], []);
  assert.equal(present.todoDefinitions, 4, "年間計画のカードも TODO 定義に数える");
  // [mutation] 任意ファイルの許可が無ければ固定構成の外 (DG012) になる
  const noOptional = inspectRepository({ root, config: { ...withAnnual(config), fixedDirectoriesOptional: {} }, now: "2026-07-30" });
  assert.ok(noOptional.errors.some((item) => item.code === "DG012" && item.file.endsWith("annual.md")));
});

test("DG092: 年間計画は期日必須・ID 必須・月見出しの外は error、月の食い違いは warning、ID 重複は DG060", (t) => {
  const { root, config } = fixture(t);
  write(root, ".claude/todo/annual.md", markdown({
    title: "Annual",
    type: "weekly-plan",
    body: `### [DOCS-ORPHAN-01] 月見出しの外

## 2026-12

### [DOCS-NODUE-01] 期日なし
タグ: [収益化] [種類:制作] [実行:対話]

### [DOCS-SHIFT-01] 月の食い違い
タグ: [収益化] [種類:制作] [実行:対話] [期日:2027-01-10]

### ID なし
タグ: [収益化] [期日:2026-12-01]

### [DOCS-FEATURE-01] backlog と重複
タグ: [収益化] [謎キー:x] [期日:2026-12-02]`,
  }));
  const report = inspectRepository({ root, config: withAnnual(config), now: "2026-07-30" });
  const dg092 = pick(report, "DG092").map((item) => `${item.level}:${item.message}`).join("\n");
  assert.match(dg092, /error:frontmatter\.type は annual-plan: weekly-plan/);
  assert.match(dg092, /error:月見出し[\s\S]*DOCS-ORPHAN-01/);
  assert.match(dg092, /error:DOCS-NODUE-01に\[期日:YYYY-MM-DD\]が無い/);
  assert.match(dg092, /error:L\d+ ID なしに\[ID\]が無い/);
  assert.match(dg092, /warning:DOCS-SHIFT-01の期日 2027-01-10 が月見出し 2026-12 と食い違う/);
  assert.ok(report.errors.some((item) => item.code === "DG060" && /DOCS-FEATURE-01/.test(item.message)), "backlog と同じ ID");
  assert.ok(report.errors.some((item) => item.code === "DG056" && item.file.endsWith("annual.md")), "語彙の検査も同じ");
});

test("DG093: 起票 30 日超で誰も持っていないカードを集計 1 行で出す (古い順 5 件・🟣 と持ち主のあるカードは数えない)", (t) => {
  const { root, config } = fixture(t);
  const card = (id, tags) => `### [${id}] ${id}\nタグ: [エージェント・SSOT] [種類:改善] ${tags}\n`;
  write(root, ".claude/todo/backlog.md", markdown({
    title: "Backlog",
    type: "backlog",
    body: [
      "## 🔴 高", "",
      card("DOCS-FEATURE-01", "[実行:sweep] [起票:2026-01-01]"),
      card("STALE-A-01", "[実行:対話] [起票:2026-06-01]"),
      card("STALE-B-01", "[起票:2026-05-01]"),
      card("STALE-C-01", "[実行:対話] [起票:2026-06-03]"),
      card("STALE-D-01", "[実行:対話] [起票:2026-06-04]"),
      card("STALE-E-01", "[実行:対話] [起票:2026-06-05]"),
      card("STALE-F-01", "[実行:対話] [起票:2026-06-06]"),
      card("FRESH-01", "[実行:対話] [起票:2026-06-30]"),
      card("OWNER-01", "[実行:ユーザー] [起票:2026-01-01]"),
      card("WIN-01", "[実行:windows] [起票:2026-01-01]"),
      card("ELSE-01", "[実行:別環境] [起票:2026-01-01]"),
      card("MACHINE-01", "[実行:機械] [起票:2026-01-01]"),
      card("WIP-01", "[実行:対話] [進行中] [起票:2026-01-01]"),
      card("WAIT-01", "[実行:対話] [待ち:承認] [起票:2026-01-01]"),
      card("NOFILED-01", "[実行:対話]"),
      "## 🟣 判断待ち", "",
      card("HOLD-01", "[実行:対話] [起票:2026-01-01]"),
    ].join("\n"),
  }));
  const found = pick(inspectRepository({ root, config, now: "2026-07-30" }), "DG093");
  assert.equal(found.length, 1, "カードごとではなくファイル単位の 1 行");
  assert.equal(found[0].level, "warning");
  assert.match(found[0].message, /起票から 30 日を超え[\s\S]* 6 件 \(古い順: STALE-B-01 \(2026-05-01\) \/ STALE-A-01 \(2026-06-01\) \/ STALE-C-01 \(2026-06-03\) \/ STALE-D-01 \(2026-06-04\) \/ STALE-E-01 \(2026-06-05\)\)/);
  assert.doesNotMatch(found[0].message, /FRESH-01|STALE-F-01|HOLD-01/);
  // 境界: ちょうど 30 日は数えない
  const exact = pick(inspectRepository({ root, config, now: "2026-07-01" }), "DG093");
  assert.match(exact[0].message, / 1 件 \(古い順: STALE-B-01 \(2026-05-01\)\)/, "06-01 はちょうど 30 日で数えない");
  const next = pick(inspectRepository({ root, config, now: "2026-07-02" }), "DG093");
  assert.match(next[0].message, / 2 件 \(古い順: STALE-B-01 \(2026-05-01\) \/ STALE-A-01/, "31 日目から数える");
});

test("DG094: 統合・見送りで閉じた ID が理由なしに戻っていれば error、再発の行があれば通す", (t) => {
  const { root, config } = fixture(t);
  const ledgerFile = ".claude/state/backlog-loop/ledger.json";
  const withLedger = { ...config, todo: { ...config.todo, ledgerFile } };
  const inspect = () => pick(inspectRepository({ root, config: withLedger, now: "2026-07-30" }), "DG094");
  const card = (body) => `### [BACK-01] 戻ったカード\nタグ: [収益化] [種類:改善] [実行:対話]\n\n${body}`;
  backlogWith(root, card("本文"));
  assert.deepEqual(inspect(), [], "実行台帳が無いリポジトリでは検査しない");
  write(root, ledgerFile, JSON.stringify({ items: { "BACK-01": { status: "merged", resolution: { at: "2026-07-01", into: "PARENT-01", reason: "x" } } } }));
  assert.match(inspect()[0].message, /BACK-01はPARENT-01 へ統合済み/);
  assert.equal(inspect()[0].level, "error");
  backlogWith(root, card("- **再発** 2026-07-29 に再検出"));
  assert.deepEqual(inspect(), []);
});

test("DG095: [進行中] は上限の 3 枚まで黙って通し、4 枚目で知らせる", (t) => {
  const { root, config } = fixture(t);
  const cards = (n) => Array.from({ length: n }, (_, i) => `### [WIP-0${i}] x\nタグ: [収益化] [種類:改善] [実行:対話] [進行中]\n`).join("\n");
  backlogWith(root, cards(3));
  assert.deepEqual(pick(inspectRepository({ root, config, now: "2026-07-30" }), "DG095"), []);
  backlogWith(root, cards(4));
  assert.match(pick(inspectRepository({ root, config, now: "2026-07-30" }), "DG095")[0].message, /4 枚で上限 3 枚/);
});
