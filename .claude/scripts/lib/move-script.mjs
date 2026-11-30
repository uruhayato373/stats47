#!/usr/bin/env node
/**
 * スクリプトを別の場所へ移し、相対パスの読みと旧パスの言及を機械的に付け替える (SCRIPTS-TO-PACKAGES-02)。
 *
 *   node .claude/scripts/lib/move-script.mjs <map.json>          # 何が変わるかを表示するだけ
 *   node .claude/scripts/lib/move-script.mjs <map.json> --apply  # 実際に移す
 *
 * map.json: { "moves": [ { "from": ".claude/scripts/lib/x.mjs", "to": "packages/ops/src/a/x.mjs", "keepEntry": false } ] }
 *   keepEntry: 元のパスに薄い入口を置き直す予定のファイル (workflow・品質ゲートの台帳が名指しするパスは変えない)。
 *   bridge:    元のパスに 1 行の橋渡し (テストの require・部品の再エクスポート) を置き直す予定のファイル。
 *              main の workflow の定義が名指しする間だけ置き、リリース後に消す。旧パスの言及は書き換える。
 *   origin/main の workflow が名指しするパスは、keepEntry か bridge を付けない限り移さない (定期実行は main の定義で動く)。
 *              見るのは main の定義で動く起動 (schedule・手動・workflow_run) を持つ workflow の jobs だけ。
 *              旧パスの言及は書き換えず、基準の JSON のキーだけを新しいパスへ移す。入口のファイル自体は作らない。
 *
 * やること (どれも決定的。判断が要る箇所は最後の一覧に出すだけで、触らない):
 *   1. git mv
 *   2. 移したファイルの中の相対パスの文字列 (import・require・path.resolve の引数) を、新しい場所からの相対パスに付け替える
 *   3. ほかのファイルが移したファイルを相対パスで読んでいる箇所を、新しい相対パスに書き換える
 *      (テストのファイルは import・require の指定子とパスの組み立ての行だけ。fixture の文字列は触らず一覧に出す)
 *   4. リポジトリ直下からのパスの文字列 (package.json・workflow・基準のキー・規則・スキル・docs) を置き換える
 *   5. 残った言及・移したファイルの `.claude` の文字列・ROOT を求める式を一覧にする
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, lstatSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const CODE = /\.(?:[cm]?[jt]sx?|sh)$/;
const TEXT = /\.(?:[cm]?[jt]sx?|sh|json|ya?ml|md|toml)$/;
/** 当時のパスを記録した履歴と、機械が書く記録は書き換えない */
const HISTORY = [".claude/memory/", ".claude/state/", ".claude/todo/", "data/", "node_modules/"];
const BASELINE = /^\.claude\/config\/[\w-]+-baseline\.json$/;
const REL_LITERAL = /(["'`])(\.{1,2}\/[^"'`\n$]*?)\1/g;
const EXTENSIONS = ["", ".mjs", ".cjs", ".js", ".ts", ".mts", ".tsx"];
/** テストのファイル。fixture の文字列が相対パスの形で入るので、読みの文脈にある文字列だけを付け替える */
const TEST_FILE = /(?:^|\/)__tests__\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;
/** 文字列の直前がモジュールの指定子の位置 (from "x"・import "x"・import("x")・require("x")・vi.mock("x") など) */
const SPECIFIER_PREFIX = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire(?:\.resolve)?\s*\(\s*|\b(?:vi|jest)\.(?:mock|doMock|unmock|importActual|importMock)\s*\(\s*|\bmock\.module\s*\(\s*)$/;
/** パスの組み立て (__dirname・import.meta・new URL) の行。ROOT を求める式はテストでも付け替える */
const PATH_BUILD_LINE = /__dirname|import\.meta|new URL\(/;

const posix = (p) => p.split(path.sep).join("/");
const relativeSpec = (fromFile, target) => {
  const rel = path.posix.relative(path.posix.dirname(fromFile), target);
  return rel.startsWith(".") ? rel : `./${rel}`;
};

/**
 * 1 ファイルの中の相対パスの文字列を付け替える。
 * @param {string} text
 * @param {string} oldFile  移す前のパス (移さないファイルなら今のパス)
 * @param {string} newFile  移した後のパス (移さないファイルなら oldFile と同じ)
 * @param {Map<string, string>} moved  旧パス → 新パス
 * @param {(repoPath: string) => boolean} exists  移す前のリポジトリにそのパスがあるか
 * @param {{ line: number, text: string }[]} [skipped]  テストの中で、付け替えれば実在する先を指すのに付け替えなかった文字列 (人が確かめる)
 */
export function rewriteRelative(text, oldFile, newFile, moved, exists, skipped = []) {
  const selfMoved = oldFile !== newFile;
  const isTest = TEST_FILE.test(oldFile);
  return text.replace(REL_LITERAL, (whole, quote, spec, offset) => {
    const [bare, suffix = ""] = spec.split(/(?=[?#])/);
    const lineStart = text.lastIndexOf("\n", offset) + 1;
    const line = text.slice(lineStart, text.indexOf("\n", offset) >>> 0);
    // "../" のような点と斜線だけの文字列は、パスの組み立て (__dirname・import.meta) の行でだけ付け替える。
    // リンクや import の検査が比べる文字列 (startsWith("../") など) を壊さないため
    if (/^(?:\.\.?\/?)+$/.test(bare) && !PATH_BUILD_LINE.test(line)) return whole;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(oldFile), bare));
    // テストの中の文字列は、import・require の指定子かパスの組み立ての行だけを付け替える。fixture の文字列
    // (`'../../../../packages/x'` のように、移した先で偶然実在するもの) は触らず、実在するものだけ一覧に出す
    if (isTest && !SPECIFIER_PREFIX.test(text.slice(lineStart, offset)) && !PATH_BUILD_LINE.test(line)) {
      if (EXTENSIONS.some((e) => moved.has(resolved + e) || (selfMoved && exists(resolved + e)))) {
        skipped.push({ line: text.slice(0, offset).split("\n").length, text: line.trim().slice(0, 140) });
      }
      return whole;
    }
    const ext = EXTENSIONS.find((e) => moved.has(resolved + e));
    if (ext !== undefined) {
      const target = moved.get(resolved + ext);
      const next = relativeSpec(newFile, ext ? target.slice(0, -ext.length) : target);
      return `${quote}${next}${suffix}${quote}`;
    }
    // 移したファイル自身の読みは、指す先が実在するときだけ付け替える (実行場所からの相対パスや glob は触らない)
    if (!selfMoved || !EXTENSIONS.some((e) => exists(resolved + e))) return whole;
    const trailing = bare.endsWith("/") ? "/" : "";
    return `${quote}${relativeSpec(newFile, resolved)}${trailing}${suffix}${quote}`;
  });
}

/** リポジトリ直下からのパスの文字列を置き換える。keepEntry は基準の JSON のキーだけ */
export function replaceRepoPaths(text, file, moves) {
  let next = text;
  for (const { from, to, keepEntry } of moves) {
    if (keepEntry && !BASELINE.test(file)) continue;
    if (keepEntry) { next = next.split(`"${from}"`).join(`"${to}"`); continue; }
    next = next.split(from).join(to);
    // 正規表現に埋めたパス (pre-commit の起動条件など) は "." を "\\." と書く。同じ形で置き換える (2026-11-20 に取りこぼした)
    const escape = (p) => p.replace(/\./g, "\\.");
    next = next.split(escape(from)).join(escape(to));
  }
  return next;
}

/** 移したファイルの中で、人が確かめる行 (ROOT を求める式と .claude の文字列) */
export function reviewLines(text) {
  return text.split("\n").flatMap((line, index) => {
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) return [];
    // 点と斜線だけの文字列 ("..", "../../..") は ROOT を求める式の一部。複数行に分かれていても出す
    const root = /["'`](?:\.\.?\/?)+["'`]/.test(line);
    const claude = /["'`][^"'`]*\.claude(?:[/"'`]|$)/.test(line);
    // 相対パスに式を埋めたテンプレート文字列 (`../../${datasetPath(id)}`) は道具が付け替えないので、人が確かめる
    const template = /`(?:\.\.?\/)+[^`]*\$\{/.test(line);
    return root || claude || template ? [`${index + 1}: ${line.trim().slice(0, 140)}`] : [];
  });
}

function trackedFiles(root) {
  const out = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  return [...new Set(out.split("\0").filter(Boolean))].filter((file) => {
    if (!TEXT.test(file) || file.includes("node_modules/") || HISTORY.some((dir) => file.startsWith(dir))) return false;
    const abs = path.join(root, file);
    return existsSync(abs) && lstatSync(abs).isFile();
  });
}

/**
 * 定期実行の workflow は main の定義で動き、中で develop のコードを使う。main の定義が旧パスを名指ししている
 * ファイルを入口も橋渡しも置かずに移すと、次のリリースまで定期実行が落ちる (2026-11-19 に 3 本で起きた)。
 * @param {{ from: string, keepEntry?: boolean, bridge?: boolean }[]} moves
 * @param {string} mainWorkflowText  origin/main の .github/workflows/ を連結した本文
 * @returns {string[]} 止める理由 (空なら移してよい)
 */
export function blockedByMainWorkflows(moves, mainWorkflowText) {
  return moves
    .filter(({ from, keepEntry, bridge }) => !keepEntry && !bridge && mainWorkflowText.includes(from))
    .map(({ from }) => `${from}: origin/main の workflow が名指ししている。keepEntry: true (本体に入口を置く) か bridge: true (テスト・部品に 1 行の橋渡しを置く) を指定する`);
}

/** main の定義のまま動く起動の仕方。pull_request は PR のマージ commit の定義で、develop への push は develop の定義で動く */
const MAIN_DEFINITION_TRIGGERS = ["schedule", "workflow_dispatch", "workflow_run", "repository_dispatch"];

/**
 * main の定義で動き、中で develop を checkout する workflow の jobs の本文だけを返す。main のコードを checkout するなら
 * 定義とコードが同じ版で食い違わない。起動の条件 (`on:` の paths など) は実行しないので見ない
 * (2026-11-20 に、PR の時だけ動く pr-quality-check と push の paths: の名指しで要らない橋渡しを置いた)。
 * @param {string[]} texts  workflow の YAML の本文
 */
export function mainDefinitionJobsText(texts) {
  return texts.flatMap((text) => {
    /** @type {{ on?: unknown, true?: unknown, jobs?: unknown } | undefined} */
    let doc;
    try { doc = /** @type {any} */ (yaml.load(text)); } catch { return [text]; } // 読めない YAML は全文を見る (止める側に倒す)
    const on = doc?.on ?? doc?.true;
    const triggers = typeof on === "string" ? [on] : Array.isArray(on) ? on : Object.keys(on ?? {});
    // シェルのコメント行 (run: の中の "# ...") は実行しないので見ない (2026-11-20。blog-auto-publish がコメントで部品を名指しする)
    const jobs = yaml.dump(doc?.jobs ?? {}, { lineWidth: -1 }).split("\n").filter((line) => !/^\s*#/.test(line)).join("\n");
    return triggers.some((name) => MAIN_DEFINITION_TRIGGERS.includes(name)) && /ref:\s*(?:['"]?develop\b|\$\{\{[^}\n]*['"]develop['"])/.test(jobs) ? [jobs] : [];
  }).join("\n");
}

function mainWorkflowText(root) {
  try {
    const names = execFileSync("git", ["ls-tree", "--name-only", "origin/main", ".github/workflows/"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
    return mainDefinitionJobsText(names.map((name) => execFileSync("git", ["show", `origin/main:${name}`], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })));
  } catch {
    throw new Error("origin/main の workflow を読めない。git fetch origin main をしてから実行する");
  }
}

export function main(args = process.argv.slice(2)) {
  const rootFlag = args.indexOf("--root");
  const root = rootFlag >= 0 ? path.resolve(args[rootFlag + 1]) : fileURLToPath(new URL("../../../", import.meta.url));
  const mapFile = args.find((arg, index) => !arg.startsWith("--") && (rootFlag < 0 || index !== rootFlag + 1));
  if (!mapFile) throw new Error("usage: move-script.mjs <map.json> [--apply] [--root <dir>]");
  const apply = args.includes("--apply");
  const { moves } = JSON.parse(readFileSync(mapFile, "utf8"));
  for (const { from, to } of moves) {
    if (!existsSync(path.join(root, from))) throw new Error(`移す元が無い: ${from}`);
    if (existsSync(path.join(root, to))) throw new Error(`移す先に既にある: ${to}`);
  }
  const blocked = blockedByMainWorkflows(moves, mainWorkflowText(root));
  if (blocked.length) throw new Error(`main の定義が名指しするパスを移そうとしている:\n${blocked.join("\n")}`);
  const moved = new Map(moves.map(({ from, to }) => [posix(from), posix(to)]));
  const exists = (repoPath) => existsSync(path.join(root, repoPath));
  const files = trackedFiles(root);
  const changes = [];
  const skipped = [];
  for (const file of files) {
    const before = readFileSync(path.join(root, file), "utf8");
    const target = moved.get(file) ?? file;
    const fileSkipped = [];
    let after = CODE.test(file) ? rewriteRelative(before, file, target, moved, exists, fileSkipped) : before;
    after = replaceRepoPaths(after, file, moves);
    if (fileSkipped.length) skipped.push({ file, lines: fileSkipped });
    if (after !== before) changes.push({ file, target, after });
  }
  console.log(`移すファイル ${moves.length} / 書き換えるファイル ${changes.length}`);
  for (const { file, target } of changes) console.log(`  ${target === file ? file : `${file} → ${target}`}`);
  const printSkipped = () => {
    if (!skipped.length) return;
    console.log("\n== 書き換えなかった相対パスの文字列 (テストの fixture の可能性。import なら手で直す)");
    for (const { file, lines } of skipped) console.log(`${file}\n${lines.map(({ line, text }) => `  ${line}: ${text}`).join("\n")}`);
  };
  if (!apply) { console.log("(表示だけ。--apply で実行する)"); printSkipped(); return; }

  for (const { from, to } of moves) {
    mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
    execFileSync("git", ["mv", from, to], { cwd: root });
  }
  for (const { target, after } of changes) writeFileSync(path.join(root, target), after);

  printSkipped();
  console.log("\n== 確かめる行 (ROOT を求める式・.claude の文字列)");
  for (const { to } of moves) {
    const lines = reviewLines(readFileSync(path.join(root, to), "utf8"));
    if (lines.length) console.log(`${to}\n${lines.map((line) => `  ${line}`).join("\n")}`);
  }
  console.log("\n== 旧パスの名前が残っている箇所 (入口を残すファイルの名指しは残ってよい)");
  for (const { from, keepEntry } of moves) {
    let hits = "";
    try {
      hits = execFileSync("git", ["-c", "core.quotepath=off", "grep", "-n", "-F", from, "--", ".", ":!.claude/memory", ":!.claude/state", ":!.claude/todo", ":!data"], { cwd: root, encoding: "utf8" }).trim();
    } catch { /* 0 件 */ }
    if (hits) console.log(`${from}${keepEntry ? " (入口を残す)" : ""}\n${hits.split("\n").slice(0, 12).map((line) => `  ${line.slice(0, 170)}`).join("\n")}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
