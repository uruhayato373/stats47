#!/usr/bin/env node
"use strict";

/**
 * docs governance checker
 *
 * 人・agent向けの判断規則: .claude/rules/docs-vs-issues.md
 * 決定的な機械契約:       .claude/config/docs-governance.json
 *
 * Usage:
 *   node .claude/scripts/lib/check-docs-governance.cjs
 *   node .claude/scripts/lib/check-docs-governance.cjs --fail-on-warn
 *   node .claude/scripts/lib/check-docs-governance.cjs --json
 *   node .claude/scripts/lib/check-docs-governance.cjs --fix
 *
 * --fix は生成管理された実装計画INDEXだけを更新する。文書の統合・削除・
 * frontmatter日付の書換えは意味判断が必要なため自動実行しない。
 */

const fs = require("node:fs");
const path = require("node:path");
const backlogLib = require("../../../packages/ops/src/management/backlog-lib.cjs");
const { reappearedIds } = require("../../../packages/ops/src/management/backlog-intake.cjs");
const { DEFAULT_UNTRIAGED_MAX_AGE_DAYS, LIMITS, daysBetween, isIsoDate, isUntriagedStale } = require("../../../packages/ops/src/management/backlog-kpi.cjs");
const strategyLanes = require("../../../packages/ops/src/management/strategy-lanes.cjs");

const DEFAULT_ROOT =
  process.env.DOCS_GOVERNANCE_ROOT ||
  process.env.STATS47_SCAN_ROOT ||
  path.resolve(__dirname, "..", "..", "..");
const DEFAULT_CONFIG =
  process.env.DOCS_GOVERNANCE_CONFIG ||
  ".claude/config/docs-governance.json";

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function relative(root, file) {
  return toPosix(path.relative(root, file));
}

function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

/**
 * git が symlink を通常ファイルとして展開したもの (materialized symlink) かを判定する。
 *
 * Windows の `core.symlinks=false` なチェックアウトでは、git は mode 120000 の entry を
 * 「リンク先の相対パス 1 行だけを含む通常ファイル」として書き出す。`lstat` は symlink と
 * 認識しないため素朴に内容比較すると必ず不一致になり、リポジトリ側は正しいのに
 * DG003 が上がり続ける (実測: AGENTS.md が "CLAUDE.md" の 9 バイトファイルになる)。
 *
 * 本物のドリフト (mirror が canonical の古い複製になっている等) は引き続き検出したいので、
 * **「改行を含まない短い文字列」かつ「そこから解決した実体が canonical と同一」** の
 * 両方を満たすときだけ symlink とみなす。中身が実際の文書なら 1 つ目の条件で落ちる。
 */
function isMaterializedSymlink(mirrorAbs, canonicalAbs) {
  const target = readText(mirrorAbs).trim();
  // 空・複数行・長すぎるものはパスではなく文書とみなす (PATH_MAX 相当で足切り)。
  if (!target || target.length > 260 || /[\r\n]/.test(target)) return false;
  try {
    const resolved = path.resolve(path.dirname(mirrorAbs), target);
    if (!fs.existsSync(resolved)) return false;
    return fs.realpathSync(resolved) === fs.realpathSync(canonicalAbs);
  } catch {
    return false;
  }
}

function loadConfig(root = DEFAULT_ROOT, configPath = DEFAULT_CONFIG) {
  const absolute = path.resolve(root, configPath);
  const parsed = JSON.parse(fs.readFileSync(absolute, "utf8"));
  if (parsed.version !== 1) {
    throw new Error(`unsupported docs governance config version: ${parsed.version}`);
  }
  return parsed;
}

function walk(directory, output = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(directory, { withFileTypes: true });
  } catch {
    return output;
  }
  for (const entry of entries) {
    if ([".git", "node_modules", ".next", "dist", "coverage"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute, output);
    else output.push(absolute);
  }
  return output;
}

function parseFrontmatter(text) {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) {
    return { exists: false, values: {}, raw: "" };
  }
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { exists: false, values: {}, raw: "" };
  const values = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (/^\s/.test(line) || /^\s*(?:#|$)/.test(line)) continue;
    const field = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*?)\s*$/);
    if (!field) continue;
    let value = field[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[field[1]] = value;
  }
  return { exists: true, values, raw: match[1] };
}

function finding(level, code, file, message) {
  return { level, code, file, message };
}

function dateAtJst(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isoWeek(dateText) {
  // 正本は packages/ops/src/metrics/periods.mjs (JST の暦日で数える。SCRIPT-ISO-WEEK-UNIFY-01)
  return require("../../../packages/ops/src/metrics/periods.mjs").isoWeekOf(dateText);
}

/**
 * 週次計画として受け付ける週。判定はレビューの期限検査と同じ関数 (review-cadence.mjs) で、
 * 来週分を先に書いてよい曜日は root の review-wiring.json の plans.weekly.earliestWeekday (無ければ日曜) が決める。
 * 2026-10-10 に土曜へ変えたとき、ここだけ日曜固定のまま残っていた (土曜に書いた来週の計画を DG032 が警告した)。
 */
function acceptedWeeklyPlanWeeks(dateText, root = DEFAULT_ROOT) {
  const { acceptedWeeklyPlanWeeks: accepted } = require("../../../packages/ops/src/management/review-cadence.mjs");
  let planConf = {};
  try {
    planConf = JSON.parse(fs.readFileSync(path.join(root, ".claude/config/review-wiring.json"), "utf8")).plans?.weekly ?? {};
  } catch {
    // 配線の正本が無いリポジトリ (テストの fixture 等) は既定 (日曜から来週分を許す)
  }
  return accepted(new Date(`${dateText}T00:00:00Z`), planConf);
}

function escapeTable(value) {
  return String(value || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

/**
 * 常時読み込みされる指示量の上限 (DG070-072)。
 *
 * Claude Code は CLAUDE.md と `.claude/rules/*.md` のうち frontmatter `paths:` を持たないものを
 * 起動時に無条件で context へ載せる (custom subagent にも継承される)。2026-09-08 の実測で 41 rule
 * 10,290 行が毎セッション読まれ、haiku subagent が「Prompt too long」で起動できなかった。
 * paths 付き rule は一致ファイルを Read したときだけ載るので、常時分を上限で固定し、
 * paths の glob が実在しないディレクトリを指す (= 永久に読まれない) 事故も同時に止める。
 */
function expandBraces(pattern) {
  const match = pattern.match(/\{([^{}]*)\}/);
  if (!match) return [pattern];
  return match[1]
    .split(",")
    .flatMap((alternative) => expandBraces(pattern.replace(match[0], alternative)));
}

function fixedGlobPrefix(pattern) {
  const segments = [];
  for (const segment of pattern.split("/")) {
    if (/[*?[]/.test(segment)) break;
    segments.push(segment);
  }
  return segments.join("/");
}

function parsePathsFrontmatter(raw) {
  // frontmatter 本文から `paths:` の YAML list (- "glob") だけを読む。値は文字列配列に限る
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((line) => /^paths:\s*$/.test(line));
  if (start < 0) {
    const inline = lines.find((line) => /^paths:\s*\S/.test(line));
    return inline ? { present: true, valid: false, globs: [] } : { present: false, valid: true, globs: [] };
  }
  const globs = [];
  for (const line of lines.slice(start + 1)) {
    if (/^[A-Za-z]/.test(line)) break;
    const item = line.match(/^\s+-\s*"?([^"]+?)"?\s*$/);
    if (!item) {
      if (line.trim() === "") continue;
      return { present: true, valid: false, globs };
    }
    globs.push(item[1]);
  }
  return { present: true, valid: globs.length > 0, globs };
}

function checkAlwaysLoadedInstructions(root, config, add) {
  const policy = config.alwaysLoadedInstructions;
  if (!policy) return;
  const entryFile = policy.entryFile;
  const entryText = readText(path.join(root, entryFile));
  // `wc -l` と同じ数え方 (末尾改行の後ろを 1 行に数えない)。上限値を wc で確かめられるようにする
  const countLines = (text) => {
    if (!text) return 0;
    const lines = text.split(/\r?\n/);
    if (lines[lines.length - 1] === "") lines.pop();
    return lines.length;
  };
  const entryLines = countLines(entryText);
  if (entryLines > policy.maxEntryLines) {
    add(
      "error",
      "DG070",
      entryFile,
      `常時読み込みの入口が ${entryLines} 行で上限 ${policy.maxEntryLines} 行を超えている。詳細は paths: 付き rule か skill へ分離する`,
    );
  }

  const rulesDir = path.join(root, policy.rulesDir);
  let ruleFiles = [];
  try {
    ruleFiles = walk(rulesDir)
      .filter((file) => file.endsWith(".md"))
      .sort((a, b) => a.localeCompare(b));
  } catch {
    ruleFiles = [];
  }

  let alwaysLines = entryLines;
  const alwaysRules = [];
  const ruleNames = new Set();
  for (const file of ruleFiles) {
    const rel = relative(root, file);
    ruleNames.add(path.basename(file));
    const text = readText(file);
    const frontmatter = parseFrontmatter(text);
    const paths = parsePathsFrontmatter(frontmatter.exists ? frontmatter.raw : "");
    if (!paths.present) {
      alwaysLines += countLines(text);
      alwaysRules.push(rel);
      continue;
    }
    if (!paths.valid) {
      add("error", "DG071", rel, "frontmatter の paths: は `- \"glob\"` の文字列 list で書く (空・inline は不可)");
      continue;
    }
    for (const glob of paths.globs) {
      for (const expanded of expandBraces(glob)) {
        const prefix = fixedGlobPrefix(expanded);
        if (!fs.existsSync(path.join(root, prefix || "."))) {
          add(
            "error",
            "DG071",
            rel,
            `paths: の glob \`${glob}\` の固定部分 \`${prefix}\` が存在しない (この rule は永久に読み込まれない)`,
          );
        }
      }
    }
  }
  if (alwaysLines > policy.maxTotalLines) {
    add(
      "error",
      "DG070",
      policy.rulesDir,
      `常時読み込み合計が ${alwaysLines} 行 (${entryFile} ${entryLines} + paths 無し rule ${alwaysRules.length} 本) で上限 ${policy.maxTotalLines} 行を超えている: ${alwaysRules.join(", ")}`,
    );
  }

  // 入口 ⇄ rules の参照整合。案内板 (入口と rules の一覧) が全 rule への入口を持つことと、
  // 案内板が指す rule 名が実在することの両方向を見る。
  // rules の一覧は 2026-11-24 に入口 (常時読み込み) から paths: 付きの docs-vs-issues.md へ移した
  // (ALWAYS-LOADED-TRIM-01)。一覧のファイルは policy.rulesIndexFile で変えられる
  const indexFile = policy.rulesIndexFile ?? `${policy.rulesDir}/docs-vs-issues.md`;
  const boards = [[entryFile, entryText]];
  if (fs.existsSync(path.join(root, indexFile))) boards.push([indexFile, readText(path.join(root, indexFile))]);
  const referenced = new Set();
  for (const [file, text] of boards) {
    const names = [...text.matchAll(/`([A-Za-z0-9._-]+\.md)`/g)].map((m) => m[1]);
    for (const name of names) referenced.add(name);
    for (const name of new Set(names)) {
      if (!ruleNames.has(name) && name !== path.basename(entryFile) && /-(standards|workflow|loop|protocol|api|placement|cleanup|mcp|storage|ssot|judgment|contract|prompting|issues|data|components|environment|preservation|design|schema)\.md$/.test(name)) {
        add("error", "DG072", file, `参照している rule \`${name}\` が ${policy.rulesDir} に存在しない`);
      }
    }
  }
  for (const name of ruleNames) {
    if (!referenced.has(name)) {
      add("error", "DG072", `${policy.rulesDir}/${name}`, `${entryFile} と rules の一覧 (${indexFile}) のどちらからも参照されていない rule (rules の一覧の表に 1 行足す)`);
    }
  }
}

// related_backlog の実在はカードの見出し (`### [ID]`) と improvements の表の ID 列だけで判定する。
// 本文中の言及で数えると、閉じたカードを指したまま通る (2026-10-26 DOCS-RELATED-BACKLOG-HEADING-CHECK-01)。
function collectTodoIds(text) {
  const ids = new Set();
  for (const match of text.matchAll(/^###\s+\[([A-Z0-9-]+)\]/gm)) ids.add(match[1]);
  for (const match of text.matchAll(/^\|\s*([A-Z0-9]+(?:-[A-Z0-9]+)+)\s*\|/gm)) ids.add(match[1]);
  return ids;
}

function getImplementationPlans(root, config) {
  const directory = path.join(root, config.implementationPlans.directory);
  const indexName = path.basename(config.implementationPlans.index);
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name !== indexName)
    .map((entry) => {
      const file = path.join(directory, entry.name);
      const frontmatter = parseFrontmatter(readText(file));
      return {
        file: relative(root, file),
        name: entry.name,
        title: frontmatter.values.title || entry.name.replace(/\.md$/, ""),
        status: frontmatter.values.status || "",
        relatedBacklog: frontmatter.values.related_backlog || "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "ja"));
}

function renderImplementationPlanBlock(root, config) {
  const plans = getImplementationPlans(root, config);
  const rows = [
    config.implementationPlans.generatedBlockStart,
    "| ファイル | 内容 | Status | 関連バックログ |",
    "|---|---|---|---|",
    ...plans.map(
      (plan) =>
        `| [\`${escapeTable(plan.name)}\`](./${encodeURI(plan.name)}) | ${escapeTable(plan.title)} | \`${escapeTable(plan.status)}\` | \`${escapeTable(plan.relatedBacklog)}\` |`,
    ),
    config.implementationPlans.generatedBlockEnd,
  ];
  return rows.join("\n");
}

function fixImplementationPlanIndex(root, config) {
  const index = path.join(root, config.implementationPlans.index);
  const text = readText(index);
  const start = config.implementationPlans.generatedBlockStart;
  const end = config.implementationPlans.generatedBlockEnd;
  const block = renderImplementationPlanBlock(root, config);
  let next = text;

  if (text.includes(start) && text.includes(end)) {
    const pattern = new RegExp(
      `${start.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${end.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
    );
    next = text.replace(pattern, block);
  } else {
    const heading = "## 🟢 領域別の実行計画（active）";
    const related = "\n## 関連";
    const headingIndex = text.indexOf(heading);
    const relatedIndex = text.indexOf(related, headingIndex + heading.length);
    if (headingIndex < 0 || relatedIndex < 0) {
      throw new Error(`generated block insertion point not found: ${config.implementationPlans.index}`);
    }
    next =
      text.slice(0, headingIndex + heading.length) +
      `\n\n${block}\n` +
      text.slice(relatedIndex);
  }

  if (next !== text) {
    fs.writeFileSync(index, next, "utf8");
    return true;
  }
  return false;
}

/**
 * 検査の外に溜まる置き場 (DG087〜089)。契約は config.placement。無いリポジトリでは検査しない。
 *
 * 2026-11-13 の棚卸しで、どの検査にも掛からない場所に文書とスクリプトが溜まっていた:
 * 済んだ修正の記録や古い計画がコードの隣に README 以外の名前で残り (SCHEMA.md・PLAN.md・DARK_MODE_FIX.md・
 * TESTING_STRATEGY.md)、`.claude/scripts/` の直下に領域へ入れていないスクリプトが増えていた。
 *   DG087 アプリ・パッケージの下に `.claude/` を作らない (手順・規約・状態はリポジトリ直下の `.claude/` だけ)
 *   DG088 `.claude/scripts/` の直下は許可リストのファイルだけ (スクリプトは `<領域>/` に置く。縮小専用)
 *   DG089 `apps/`・`packages/` の Markdown で名前が英大文字だけのものは README.md・AGENTS.md・CLAUDE.md だけ
 *         (設計と契約はコードの隣の README か docs/01_技術設計 へ統合する。原稿などの小文字名は対象外)
 */
function checkPlacement(root, config, add) {
  const placement = config.placement;
  if (!placement) return;

  const nested = placement.nestedAgentDirectories;
  if (nested) {
    for (const parent of nested.parents) {
      let entries = [];
      try {
        entries = fs.readdirSync(path.join(root, parent), { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries.filter((item) => item.isDirectory())) {
        for (const absolute of walk(path.join(root, parent, entry.name, nested.name))) {
          add(
            "error",
            "DG087",
            relative(root, absolute),
            `${parent}/*/${nested.name}/ にファイルを置かない。手順・規約・状態はリポジトリ直下の ${nested.name}/ に置く`,
          );
        }
      }
    }
  }

  const scriptsRoot = placement.scriptsRoot;
  if (scriptsRoot) {
    const allowed = new Set(scriptsRoot.allowedFiles);
    let entries = [];
    try {
      entries = fs.readdirSync(path.join(root, scriptsRoot.directory), { withFileTypes: true });
    } catch {
      entries = [];
    }
    const actual = entries.filter((entry) => entry.isFile() && !entry.name.startsWith(".")).map((entry) => entry.name);
    for (const name of actual.filter((item) => !allowed.has(item)).sort()) {
      add(
        "error",
        "DG088",
        `${scriptsRoot.directory}/${name}`,
        `${scriptsRoot.directory}/ の直下にファイルを置かない。<領域>/ のディレクトリに置く (.claude/rules/skill-code-placement.md)`,
      );
    }
    for (const name of [...allowed].filter((item) => !actual.includes(item)).sort()) {
      add(
        "error",
        "DG088",
        `${scriptsRoot.directory}/${name}`,
        "placement.scriptsRoot.allowedFiles に無いファイルが載っている。移すか消したら行も消す (縮小専用)",
      );
    }
  }

  const adjacent = placement.codeAdjacentDocs;
  if (adjacent) {
    const allowedNames = new Set(adjacent.allowedUppercaseNames);
    for (const directory of adjacent.roots) {
      for (const absolute of walk(path.join(root, directory))) {
        const name = path.basename(absolute);
        if (!/^[A-Z][A-Z0-9_-]*\.md$/.test(name) || allowedNames.has(name)) continue;
        add(
          "error",
          "DG089",
          relative(root, absolute),
          `${directory}/ に置く文書は ${adjacent.allowedUppercaseNames.join("・")} だけ。設計と契約はコードの隣の README.md か docs/01_技術設計 へ統合し、済んだ計画と修正の記録は消す`,
        );
      }
    }
  }
}

/** config の重さ (warning / warn / error) を finding の level へ。語彙外は null */
function severityLevel(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (value === "error") return "error";
  if (value === "warning" || value === "warn") return "warning";
  return null;
}

/** カードのタグ語彙 (DG056 未知キー / DG057 語彙外の値)。backlog と年間計画で共通 */
function checkCardVocabulary(card, label, file, add) {
  for (const unknown of card.unknownKeys) {
    add("error", "DG056", file, `${label}のタグキーが語彙外: [${unknown.raw}]`);
  }
  if (card.executor && !backlogLib.EXECUTORS.includes(card.executor)) {
    add("error", "DG057", file, `${label}の実行が語彙外: ${card.executor}`);
  }
  if (card.kind && !backlogLib.KINDS.includes(card.kind)) {
    add("error", "DG057", file, `${label}の種類が語彙外: ${card.kind}`);
  }
  for (const wait of card.waits.filter((value) => !backlogLib.WAITS.includes(value))) {
    add("error", "DG057", file, `${label}の待ちが語彙外: ${wait} (${backlogLib.WAITS.join(" / ")})`);
  }
}

/**
 * 年間計画 (DG092)。カードは `## YYYY-MM` の月見出しの下に置き、[ID] と [期日:] が必須。
 * ID の重複は backlog・improvements と同じ DG060 で見る (todoDefinitions へ足す)。
 * 月見出しと期日の月が食い違うものは warning (どちらかの書き間違い)。
 */
function checkAnnualPlan({ root, config, annualFile, frontmatter, todoDefinitions, add }) {
  const expectedType = config.todo.annual.type;
  const actualType = frontmatter?.values.type;
  if (expectedType && frontmatter?.exists && actualType !== expectedType) {
    add("error", "DG092", annualFile, `frontmatter.type は ${expectedType}: ${actualType ?? "(なし)"}`);
  }
  const text = readText(path.join(root, annualFile));
  for (const orphan of backlogLib.findAnnualOrphanHeadings(text)) {
    add("error", "DG092", annualFile, `月見出し (## YYYY-MM) の外の見出しはカードにならない (L${orphan.line}: ${orphan.title})`);
  }
  for (const card of backlogLib.parseAnnual(text)) {
    const label = card.id ?? `L${card.line} ${card.title}`;
    if (card.id) {
      todoDefinitions.push({ id: card.id, file: annualFile });
      if (!new RegExp(config.todo.idPattern).test(card.id)) {
        add("error", "DG050", annualFile, `TODO ID形式が不正: ${card.id}`);
      }
    } else {
      add("error", "DG092", annualFile, `${label}に[ID]が無い (### [ID] タスク名)`);
    }
    checkCardVocabulary(card, label, annualFile, add);
    if (!isIsoDate(card.due ?? "")) {
      add("error", "DG092", annualFile, `${label}に[期日:YYYY-MM-DD]が無い${card.due ? ` (読めない値: ${card.due})` : ""}。年間計画は期日で月次・週次へ引く`);
    } else if (card.due.slice(0, 7) !== card.month) {
      add("warning", "DG092", annualFile, `${label}の期日 ${card.due} が月見出し ${card.month} と食い違う`);
    }
  }
}

function inspectRepository({
  root = DEFAULT_ROOT,
  config = loadConfig(root),
  now = process.env.DOCS_GOVERNANCE_NOW || dateAtJst(),
} = {}) {
  const findings = [];
  const docsRoot = path.join(root, "docs");
  const add = (level, code, file, message) =>
    findings.push(finding(level, code, file, message));

  // SSOTとClaude/Codex共有入口
  const canonical = path.join(root, config.sharedAgentInstructions.canonical);
  if (!fs.existsSync(canonical)) {
    add("error", "DG001", config.sharedAgentInstructions.canonical, "共有agent指示の正典が存在しない");
  }
  for (const mirrorPath of config.sharedAgentInstructions.mirrors) {
    const mirror = path.join(root, mirrorPath);
    if (!fs.existsSync(mirror)) {
      add("error", "DG002", mirrorPath, "共有agent指示のmirrorが存在しない");
      continue;
    }
    let same = false;
    try {
      if (fs.lstatSync(mirror).isSymbolicLink()) {
        same = fs.realpathSync(mirror) === fs.realpathSync(canonical);
      } else {
        same = readText(mirror) === readText(canonical) || isMaterializedSymlink(mirror, canonical);
      }
    } catch {
      same = false;
    }
    if (!same) {
      add(
        "error",
        "DG003",
        mirrorPath,
        `${config.sharedAgentInstructions.canonical}と同一内容または同ファイルへのsymlinkではない`,
      );
    }
  }

  for (const required of config.requiredReferences) {
    const text = readText(path.join(root, required.file));
    if (!text) {
      add("error", "DG004", required.file, "必須参照元が存在しない、または空");
      continue;
    }
    for (const expected of required.contains) {
      if (!text.includes(expected)) {
        add("error", "DG005", required.file, `必須参照がない: ${expected}`);
      }
    }
  }

  // docs直下のallowlist
  const allowedFiles = new Set(config.topLevel.allowedFiles);
  const allowedDirectories = new Set(config.topLevel.allowedDirectories);
  for (const entry of fs.readdirSync(docsRoot, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const item = `docs/${entry.name}`;
    if (entry.isDirectory() && !allowedDirectories.has(item)) {
      add("error", "DG010", item, "docs直下の未登録ディレクトリ");
    } else if (entry.isFile() && !allowedFiles.has(item)) {
      add("error", "DG011", item, "docs直下の未登録ファイル");
    }
  }

  // 固定ディレクトリは追加・欠落を許さない
  for (const [directory, expectedNames] of Object.entries(config.fixedDirectories)) {
    const absolute = path.join(root, directory);
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isDirectory()) {
      add("error", "DG013", directory, "固定構成の必須ディレクトリが欠落");
      continue;
    }
    const actual = fs
      .readdirSync(absolute, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
    const expected = [...expectedNames].sort();
    // 置いてもよいが、無くてもよいファイル (例: 年間計画 annual.md は作るまで無い)
    const optional = config.fixedDirectoriesOptional?.[directory] ?? [];
    for (const name of actual.filter((name) => !expected.includes(name) && !optional.includes(name))) {
      add("error", "DG012", `${directory}/${name}`, "固定構成にないファイル。既存SSOTへ統合する");
    }
    for (const name of expected.filter((name) => !actual.includes(name))) {
      add("error", "DG013", `${directory}/${name}`, "固定構成の必須ファイルが欠落");
    }
  }

  for (const directory of config.flatDirectories) {
    const absolute = path.join(root, directory);
    if (!fs.existsSync(absolute)) continue;
    for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        add("error", "DG014", `${directory}/${entry.name}`, "フラット構成にサブディレクトリを作成できない");
      }
    }
  }

  // archive/review/handoffはcontent領域を含むdocs全域で禁止する。
  for (const absolute of walk(docsRoot)) {
    const file = relative(root, absolute);
    const segments = file.split("/");
    const forbiddenDir = segments.slice(1, -1).find((segment) =>
      config.naming.forbiddenDirectoryNames.some(
        (term) => segment.toLocaleLowerCase() === term.toLocaleLowerCase(),
      ),
    );
    if (forbiddenDir) {
      add("error", "DG015", file, `禁止ディレクトリを含む: ${forbiddenDir}`);
    }
  }

  const governedFiles = config.governedDirectories
    .flatMap((directory) =>
      walk(path.join(root, directory)).filter((file) => file.endsWith(".md")),
    )
    .sort();
  const titleOwners = new Map();
  const frontmatters = new Map();
  const datedPattern = new RegExp(config.naming.datedFilePattern, "i");

  for (const absolute of governedFiles) {
    const file = relative(root, absolute);
    const basename = path.basename(file);
    const text = readText(absolute);
    const frontmatter = parseFrontmatter(text);
    frontmatters.set(file, frontmatter);

    if (!frontmatter.exists) {
      add("error", "DG020", file, "frontmatterがない");
      continue;
    }
    for (const field of config.frontmatter.requiredFields) {
      if (!frontmatter.values[field]) {
        add("error", "DG021", file, `frontmatter.${field}がない`);
      }
    }
    const status = frontmatter.values.status;
    if (status && !config.frontmatter.allowedStatuses.includes(status)) {
      const inactive = config.frontmatter.inactiveStatuses.includes(status);
      add(
        "error",
        inactive ? "DG022" : "DG023",
        file,
        inactive
          ? `完了・廃止状態(${status})の文書を残さずGit履歴へ移す`
          : `未許可のstatus: ${status}`,
      );
    }
    const updated = frontmatter.values.updated;
    if (updated) {
      if (!isIsoDate(updated)) {
        add("error", "DG024", file, `updatedがYYYY-MM-DDではない: ${updated}`);
      } else if (daysBetween(now, updated) > 0) {
        add("error", "DG025", file, `updatedが未来日: ${updated}`);
      }
    }
    const title = frontmatter.values.title;
    if (title) {
      if (titleOwners.has(title)) {
        add("error", "DG026", file, `titleが重複: ${title} (${titleOwners.get(title)})`);
      } else {
        titleOwners.set(title, file);
      }
    }
    if (datedPattern.test(basename)) {
      add("error", "DG027", file, "管理文書に日付付きファイル名を使わない。既存SSOTへ統合する");
    }
    const forbiddenTerm = config.naming.forbiddenFileTerms.find((term) =>
      basename.toLocaleLowerCase().includes(term.toLocaleLowerCase()),
    );
    if (forbiddenTerm) {
      add("error", "DG028", file, `保存禁止の一時文書名を含む: ${forbiddenTerm}`);
    }
  }

  // 鮮度は警告。構造CIを止めず、週次 --fail-on-warn で通知する。
  for (const absolute of governedFiles) {
    const file = relative(root, absolute);
    const freshness = config.freshness.find(
      (rule) => rule.file === file || (rule.pathPrefix && file.startsWith(rule.pathPrefix)),
    );
    if (!freshness) continue;
    const updated = frontmatters.get(file)?.values.updated;
    if (!updated || !/^\d{4}-\d{2}-\d{2}$/.test(updated)) continue;
    const age = daysBetween(updated, now);
    if (age > freshness.maxAgeDays) {
      add(
        "warning",
        "DG030",
        file,
        `最終確認から${age}日。上限${freshness.maxAgeDays}日を超過`,
      );
    }
  }

  // ★パスは config から読む (2026-08-18)。ここを直書きにすると TODO の配置を変えたとき
  //   DG031/032 だけが無音で死ぬ (他は全て config 駆動なので移設に追従してしまう)。
  const monthFile = config.todo.monthFile;
  const weekFile = config.todo.weekFile;
  const expectedMonth = now.slice(0, 7);
  const acceptedWeeks = acceptedWeeklyPlanWeeks(now, root);
  const actualMonth = frontmatters.get(monthFile)?.values.month;
  const actualWeek = frontmatters.get(weekFile)?.values.week;
  if (actualMonth && actualMonth !== expectedMonth) {
    add("warning", "DG031", monthFile, `monthが現在月でない: ${actualMonth} (現在 ${expectedMonth})`);
  }
  if (actualWeek && !acceptedWeeks.includes(actualWeek)) {
    add(
      "warning",
      "DG032",
      weekFile,
      `weekが有効週でない: ${actualWeek} (有効 ${acceptedWeeks.join(" / ")})`,
    );
  }

  // 実装計画: 命名、backlog参照、INDEX生成ブロック
  const planPattern = new RegExp(config.naming.implementationPlanPattern);
  const plans = getImplementationPlans(root, config);
  const annualFile = config.todo.annual?.file ?? null;
  const todoIds = collectTodoIds(
    [...config.todo.files, ...(annualFile ? [annualFile] : [])].map((file) => readText(path.join(root, file))).join("\n"),
  );
  for (const plan of plans) {
    if (!planPattern.test(plan.name)) {
      add("error", "DG040", plan.file, "実装計画のファイル名がNN_日本語名.md形式ではない");
    }
    if (config.implementationPlans.requiredRelatedBacklog && !plan.relatedBacklog) {
      add("error", "DG041", plan.file, "activeな実装計画にrelated_backlogがない");
    } else if (plan.relatedBacklog === "null") {
      add("warning", "DG042", plan.file, "related_backlogがnull (受け皿のカードが無い)。未完了の作業があればカードを起票して指す");
    } else if (plan.relatedBacklog && !todoIds.has(plan.relatedBacklog)) {
      add("error", "DG042", plan.file, `related_backlogがTODOに存在しない: ${plan.relatedBacklog}`);
    }
  }
  const indexText = readText(path.join(root, config.implementationPlans.index));
  const expectedBlock = renderImplementationPlanBlock(root, config);
  if (!indexText.includes(expectedBlock)) {
    add(
      "error",
      "DG043",
      config.implementationPlans.index,
      "active実装計画一覧が実ファイルと不一致。npm run docs:fixを実行する",
    );
  }

  // TODO定義ID。現在計画内の参照は定義として数えない。
  const todoDefinitions = [];
  const improvementFile = config.todo.files[0];
  const improvementText = readText(path.join(root, improvementFile));
  let inImprovementTable = false;
  for (const line of improvementText.split(/\r?\n/)) {
    if (/^\|\s*ID\s*\|/.test(line)) {
      inImprovementTable = true;
      continue;
    }
    if (inImprovementTable && line.trim() === "") {
      inImprovementTable = false;
      continue;
    }
    if (!inImprovementTable || /^\|\s*:?-+/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length !== 6) {
      add("error", "DG049", improvementFile, `改善TODO表は6列必須: ${line.trim()}`);
      continue;
    }
    const [id, title, status, due, owner, metric] = cells;
    todoDefinitions.push({ id, file: improvementFile });
    if (!new RegExp(config.todo.idPattern).test(id)) {
      add("error", "DG050", improvementFile, `TODO ID形式が不正: ${id}`);
    }
    if (!title || !owner || !metric) {
      add("error", "DG051", improvementFile, `${id}のタイトル・Owner・Metricのいずれかが空`);
    }
    if (!config.todo.allowedImprovementStatuses.includes(status)) {
      add("error", "DG052", improvementFile, `${id}のStatusが未許可: ${status}`);
    }
    if (!isIsoDate(due)) {
      add("error", "DG053", improvementFile, `${id}のDueがYYYY-MM-DDではない: ${due}`);
    } else if (daysBetween(due, now) > 0) {
      add("warning", "DG054", improvementFile, `${id}のDue超過: ${due}`);
    }
  }

  // カード型バックログ (v3-unified)。構文・語彙の正典は .claude/rules/todo-standards.md、
  // パーサは backlog-lib.cjs が唯一の実装 (admin / backlog-loop と同じものを使う)。
  // パースは寛容・リントは厳格: 未知タグキーや語彙外の値はここで error にする。
  // 分類待ち (タグ・実行・種類の欠落) は**ファイル単位の集計 warning** に畳む —
  // カードごとに warning を出すと移行直後に数十行が並び、週次 --fail-on-warn の
  // 信号 (Due 超過等) が埋もれるため。
  const waitPlacementLevel = severityLevel(config.todo.waitPlacement?.severity, "warning");
  if (waitPlacementLevel === null) {
    add("error", "DG090", DEFAULT_CONFIG, `todo.waitPlacement.severity は warning / error: ${config.todo.waitPlacement?.severity}`);
  }
  const untriagedMaxAgeDays = config.todo.untriagedMaxAgeDays ?? DEFAULT_UNTRIAGED_MAX_AGE_DAYS;
  for (const todoFile of config.todo.files.slice(1)) {
    const text = readText(path.join(root, todoFile));
    const cards = backlogLib.parseBacklog(text);

    for (const orphan of backlogLib.findOrphanHeadings(text)) {
      add(
        "error",
        "DG055",
        todoFile,
        `tierセクション外の見出しはカードにならない (L${orphan.line}: ${orphan.title})`,
      );
    }

    let untagged = 0;
    const untriagedStale = [];
    const inProgress = [];
    let noExecutor = 0;
    let noKind = 0;
    let noId = 0;
    for (const card of cards) {
      if (card.id) {
        todoDefinitions.push({ id: card.id, file: todoFile });
        if (!new RegExp(config.todo.idPattern).test(card.id)) {
          add("error", "DG050", todoFile, `TODO ID形式が不正: ${card.id}`);
        }
      } else {
        noId += 1;
      }
      const label = card.id ?? `L${card.line} ${card.title}`;
      checkCardVocabulary(card, label, todoFile, add);
      if (card.kind === "定期") {
        add(
          "error",
          "DG061",
          todoFile,
          `${label}は反復タスクのためbacklogへ置けない。workflow / skill + stateへ移し、週次・月次はID参照だけにする`,
        );
      }
      // 待ちの理由のうち、backlog に置かないもの (時期 → 年間計画 / 観測 → 改善)。DG090 は移行が済むまで
      // config の todo.waitPlacement.severity (既定 warning) で重さを決め、DG091 の期日欠落は常に error
      for (const wait of card.waits.filter((value) => value in backlogLib.WAIT_PLACEMENT)) {
        add(
          waitPlacementLevel,
          "DG090",
          todoFile,
          `${label}は[待ち:${wait}]なので backlog に置かない。${backlogLib.WAIT_PLACEMENT[wait]} へ移す`,
        );
        if (!isIsoDate(card.due ?? "")) {
          add(
            "error",
            "DG091",
            todoFile,
            `${label}は[待ち:${wait}]なのに[期日:YYYY-MM-DD]が無い${card.due ? ` (読めない値: ${card.due})` : ""}。いつ再開・判定するかを期日で書く`,
          );
        }
      }
      if (card.wip) inProgress.push(card.id ?? label);
      if (isUntriagedStale(card, now, untriagedMaxAgeDays)) untriagedStale.push(card);
      if (!card.hasTagLine) untagged += 1;
      else if (!card.executor) noExecutor += 1;
      if (!card.kind) noKind += 1;
    }

    const pending = untagged + noExecutor;
    if (pending > 0 || noId > 0) {
      add(
        "warning",
        "DG058",
        todoFile,
        `分類待ち ${pending} 件 (タグ行なし ${untagged} / 実行なし ${noExecutor} / ID なし ${noId}) — todo-curator が漸次付与する`,
      );
    }
    if (noKind > 0) {
      add("warning", "DG059", todoFile, `種類なし ${noKind} 件 / 全 ${cards.length} カード`);
    }
    if (untriagedStale.length > 0) {
      const oldest = [...untriagedStale]
        .sort((a, b) => a.filed.localeCompare(b.filed) || a.line - b.line)
        .slice(0, 5)
        .map((card) => `${card.id ?? `L${card.line}`} (${card.filed})`);
      add(
        "warning",
        "DG093",
        todoFile,
        `起票から ${untriagedMaxAgeDays} 日を超え、[進行中]・[待ち:]・外部作業・自動処理のどれも無い 🔴🟡 のカード ${untriagedStale.length} 件 (古い順: ${oldest.join(" / ")})。担当工程を決めても着手には数えない。backlog:waits -- board --aged で着手・待ち・統合の候補を確認`,
      );
    }

    if (inProgress.length > LIMITS.wip) {
      add(
        "warning",
        "DG095",
        todoFile,
        `[進行中] が ${inProgress.length} 枚で上限 ${LIMITS.wip} 枚を超えている (${inProgress.join(" / ")})。いま手を動かしていないものは印を外し、先に終えられるものから終える`,
      );
    }

    // 大きさ。リポジトリは 1 ファイルの上限 (check-repo-hygiene) を超えると作業ツリー全体のコミットが止まる。
    // 超えてから気づくと、起票した人でなく次にコミットする全員が止まるので、近づいた時点で知らせる
    // (2026-11-13 に backlog.md が上限に達し、別のセッションのコミットが 3 回止まった)。
    const budget = config.todo.sizeBudget;
    if (budget) {
      const fileBytes = Buffer.byteLength(text);
      if (fileBytes >= budget.maxFileBytes * budget.warnFileRatio) {
        add(
          "warning",
          "DG085",
          todoFile,
          `${fileBytes} バイトで、1 ファイルの上限 ${budget.maxFileBytes} バイトの ${Math.floor((fileBytes / budget.maxFileBytes) * 100)}%。超えると全コミットが止まる。完了済みのカードを消すか、済んだ作業の経緯を本文から削る`,
        );
      }
      const lines = text.split("\n");
      const large = cards
        .map((card) => ({
          label: card.id ?? `L${card.line}`,
          bytes: Buffer.byteLength(lines.slice(card.startLine - 1, card.endLine).join("\n")),
        }))
        .filter((card) => card.bytes > budget.maxCardBytes)
        .sort((a, b) => b.bytes - a.bytes);
      if (large.length > 0) {
        add(
          "warning",
          "DG086",
          todoFile,
          `${budget.maxCardBytes} バイトを超えるカード ${large.length} 枚 (大きい順: ${large
            .slice(0, 3)
            .map((card) => `${card.label} ${card.bytes}`)
            .join(" / ")})。カードには未完了の行動だけを書き、経緯は git に任せる`,
        );
      }
    }
  }

  // 年間計画 (annual.md)。月見出しの下に backlog と同じカード構文を置く。ファイルが無い間は検査しない
  if (annualFile && fs.existsSync(path.join(root, annualFile))) {
    checkAnnualPlan({ root, config, annualFile, frontmatter: frontmatters.get(annualFile), todoDefinitions, add });
  }

  // 統合・見送りで閉じた ID が、理由を書かずに戻っていないか。古い枝のマージ・手編集・書き込みの途中の中断で起きる
  const ledgerFile = config.todo.ledgerFile;
  if (ledgerFile && fs.existsSync(path.join(root, ledgerFile))) {
    const openCards = [
      ...config.todo.files.slice(1).map((file) => [file, backlogLib.parseBacklog]),
      ...(annualFile ? [[annualFile, backlogLib.parseAnnual]] : []),
    ].flatMap(([file, parse]) => (fs.existsSync(path.join(root, file)) ? parse(readText(path.join(root, file))).map((c) => ({ ...c, file })) : []));
    const { items } = JSON.parse(readText(path.join(root, ledgerFile)));
    for (const back of reappearedIds(openCards, items)) {
      add(
        "error",
        "DG094",
        openCards.find((c) => c.id === back.id).file,
        `${back.id}は${back.state === "merged" ? `${back.into} へ統合済み` : `見送り済み (再検討: ${back.reopenWhen})`}なのに開いている (L${back.line})。npm run backlog -- ${back.state === "merged" ? "merge" : "drop"} をもう一度実行して消すか、再発なら本文に「- **再発** 日付と理由」を書く`,
      );
    }
  }

  // 月次・週次は TODO のコピー先ではなく、既存 ID を選ぶ計画ビュー。
  // カード見出しやタグ行を許すと status / 完了条件が backlog と二重管理になる。
  for (const planFile of [config.todo.monthFile, config.todo.weekFile].filter(Boolean)) {
    const text = readText(path.join(root, planFile));
    if (/^###\s+\[[A-Z0-9-]+\]/m.test(text) || /^タグ:\s*/m.test(text)) {
      add(
        "error",
        "DG062",
        planFile,
        "月次・週次計画にカード構文を複製できない。backlog / improvements の既存IDだけを参照する",
      );
    }
  }

  // 領域と構え (事業戦略の優先順位表) → 月次 focus_domains → 週次 Must → backlog [領域:] の配線と、計画の規律 (DG081/082)。
  // 判定規則は strategy-lanes.cjs、領域の構えは台帳 business.domain-stances だけが持つ。
  for (const issue of strategyLanes.laneBoard(root, now).issues) {
    add(issue.level, issue.code, issue.file, issue.message);
  }

  // 週次・月次レビューの本文の契約 (必須見出し・申し送りの振り分け) と配線 (DG084)。判定は
  // check-review-cadence.mjs (正本 .claude/config/review-wiring.json)。期限切れ・計画の欠落は暦で決まり
  // 無関係な commit まで止めてしまうので、ここでは扱わず Stop hook と review-cadence-guard.yml に任せる。
  const cadenceScript = path.join(root, ".claude/scripts/management/check-review-cadence.mjs");
  if (fs.existsSync(cadenceScript)) {
    try {
      const out = require("node:child_process").execFileSync(process.execPath, [cadenceScript, "--json", "--date", now], {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
      for (const f of JSON.parse(out).findings) {
        // 計測の未着は毎朝の Issue (review-cadence-guard.yml) が知らせる。関係の無い commit や PR は止めない
        if (f.code === "review-missing" || f.code === "plan-missing" || f.code === "measurement-missing") continue;
        add(f.severity === "error" ? "error" : "warning", "DG084", f.file, `${f.message}。${f.fix}`);
      }
    } catch (error) {
      add("warning", "DG084", ".claude/config/review-wiring.json", `レビューの契約検査を実行できない: ${String(error.message).split("\n")[0]}`);
    }
  }

  const definitionOwners = new Map();
  for (const definition of todoDefinitions) {
    if (definitionOwners.has(definition.id)) {
      add(
        "error",
        "DG060",
        definition.file,
        `TODO IDが重複: ${definition.id} (${definitionOwners.get(definition.id)})`,
      );
    } else {
      definitionOwners.set(definition.id, definition.file);
    }
  }

  checkAlwaysLoadedInstructions(root, config, add);
  checkPlacement(root, config, add);

  findings.sort((a, b) =>
    `${a.level}:${a.code}:${a.file}:${a.message}`.localeCompare(
      `${b.level}:${b.code}:${b.file}:${b.message}`,
      "ja",
    ),
  );
  return {
    version: 1,
    policyDocument: config.policyDocument,
    checkedAt: now,
    governedFiles: governedFiles.length,
    todoDefinitions: todoDefinitions.length,
    implementationPlans: plans.length,
    errors: findings.filter((item) => item.level === "error"),
    warnings: findings.filter((item) => item.level === "warning"),
    findings,
  };
}

function printReport(report) {
  if (report.findings.length === 0) {
    console.log(
      `✓ docs governance OK — ${report.governedFiles} docs / ${report.todoDefinitions} TODO / ${report.implementationPlans} plans`,
    );
    return;
  }
  for (const item of report.findings) {
    const prefix = item.level === "error" ? "✗" : "⚠";
    const stream = item.level === "error" ? console.error : console.warn;
    stream(`${prefix} [${item.code}] ${item.file}: ${item.message}`);
  }
  const summary =
    `docs governance — errors ${report.errors.length} / warnings ${report.warnings.length} / ` +
    `${report.governedFiles} docs`;
  if (report.errors.length) console.error(summary);
  else console.warn(summary);
}

function main() {
  const args = process.argv.slice(2);
  const root = DEFAULT_ROOT;
  let config;
  try {
    config = loadConfig(root);
  } catch (error) {
    console.error(`✗ docs governance configを読めない: ${String(error)}`);
    process.exit(2);
  }

  if (args.includes("--fix")) {
    try {
      const changed = fixImplementationPlanIndex(root, config);
      console.log(changed ? "✓ 実装計画INDEXを再生成" : "✓ 実装計画INDEXは最新");
    } catch (error) {
      console.error(`✗ docs自動修正に失敗: ${String(error)}`);
      process.exit(2);
    }
  }

  const report = inspectRepository({ root, config });
  if (args.includes("--json")) console.log(JSON.stringify(report, null, 2));
  else printReport(report);

  const fail =
    report.errors.length > 0 ||
    (args.includes("--fail-on-warn") && report.warnings.length > 0);
  process.exit(fail ? 1 : 0);
}

if (require.main === module) main();

module.exports = {
  acceptedWeeklyPlanWeeks,
  dateAtJst,
  fixImplementationPlanIndex,
  inspectRepository,
  isIsoDate,
  isUntriagedStale,
  isoWeek,
  loadConfig,
  parseFrontmatter,
  renderImplementationPlanBlock,
};
