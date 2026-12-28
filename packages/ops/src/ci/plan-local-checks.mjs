// 読み取り専用。実行・合格判定・CIのジョブ選択には使わない。
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { classifyPrQualityPaths } from "./plan-pr-quality.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));

/** 判定できない差分を空集合に置き換えない。改名は旧パスも含める。 */
export function localDiff(cwd, base = "HEAD") {
  if (base !== "HEAD" && !/^[0-9a-f]{7,40}$/.test(base)) throw Error("開始コミットのSHAを指定してください");
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  const sha = git("rev-parse", "--verify", base + "^{commit}").trim();
  if (base !== "HEAD") git("merge-base", "--is-ancestor", sha, "HEAD");
  const diff = (...args) => git("diff", "--name-only", "--no-renames", "-z", ...args, "--");
  // ステージした変更を作業ファイル側で打ち消していても両方の差分を拾う。
  const paths = [
    base === "HEAD" ? "" : diff(sha, "HEAD"),
    diff("--cached", "HEAD"), diff(),
    git("ls-files", "--others", "--exclude-standard", "-z"),
  ].flatMap(s => s.split("\0")).filter(Boolean);
  return { sha, paths: [...new Set(paths)] };
}

export function planLocalChecks(paths, withGrowth = false) {
  const files = [...new Set(paths)];
  const touches = pattern => files.some(f => pattern.test(f));
  const local = [];
  const scopes = new Set();
  if (touches(/\.(md|mdx)$/i) || touches(/^\.claude\/config\/docs-/)) {
    local.push("npm run docs:fix", "npm run docs:check");
  }
  if (touches(/^(data\/|config\/(datasets\.mjs|schema\/)|\.claude\/state\/|\.claude\/scripts\/lib\/check-datasets)/)) {
    local.push("npm run check-datasets");
  }
  const review = touches(/^\.claude\/(?:config\/review-wiring\.json|skills\/management\/(?:weekly|monthly)-(?:review|plan)\/)/)
    || touches(/\/management\/(?:__tests__\/)?(?:check-)?review-cadence(?:\.test)?\.mjs$/);
  if (withGrowth && (review || touches(/\/(?:stats47-)?growth-queue(?:\.test)?\.(mjs|md)$|^config\/schema\/agent\.growth-queue\.schema\.json$/))) {
    local.push("npm run growth:test");
  }
  if (review) local.push("npm run review-cadence:test");
  if (touches(/^packages\/ops\/src\/ci\/(?:__tests__\/)?plan-local-checks(?:\.test)?\.mjs$/)) {
    local.push("node --test packages/ops/src/ci/__tests__/plan-local-checks.test.mjs");
  }
  for (const file of files) {
    const workspace = file.match(/^((?:apps|packages)\/[^/]+)\//)?.[1];
    if (workspace && !/\.mdx?$/i.test(file)) scopes.add(workspace);
  }
  const hints = [];
  if (touches(/^contents\//)) hints.push("変更した記事・図表の出典、数値、リンクと担当の検査");
  if (touches(/^(?:data|config)\//)) hints.push("対応する生成差分・整合性・利用側の契約");
  if (touches(/^(\.claude\/(?:scripts|hooks)\/|scripts\/|\.github\/|\.husky\/)/)) hints.push("変更したスクリプト・フック・ワークフローの対象テスト");
  if (touches(/^packages\//)) hints.push("共通部品の公開契約が変わる場合は利用側も確認");
  if (touches(/^(?:(?:apps|packages)\/[^/]+\/)?(?:package(?:-lock)?\.json|tsconfig[^/]*\.json|turbo\.json)$/)) {
    hints.push("依存・設定・ロックの影響を確認。範囲が絞れない場合は統合時に全体型検査");
  }
  const ci = files.length ? classifyPrQualityPaths(files) : {};
  return { count: files.length, local, scopes: [...scopes].sort(), hints, prFlags: Object.keys(ci).filter(key => ci[key]) };
}

export function showLocalPlan(base) {
  const { sha, paths } = localDiff(root, base);
  const scripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts;
  const plan = planLocalChecks(paths, Boolean(scripts["growth:test"]));
  console.log(base && base !== "HEAD" ? "開始 " + sha : "未コミット分のみ（コミット済みも含めるには開始SHAを指定）",
    plan.count, "ファイル。計画のみ、検査未実行");
  if (!paths.length) return;
  console.log("開発中　変更に直結する検査を束ねる。対象テストと必要な型検査は変更内容から選ぶ");
  if (plan.scopes.length) console.log("直接変更した workspace", plan.scopes.join(", "));
  for (const hint of plan.hints) console.log("・" + hint);
  console.log("統合時　既に通った同一入力の検査を除き、未確認分と統合の影響を検査");
  console.log("追加候補", plan.local.join(" → ") || "なし。変更箇所の固有の検査を確認");
  console.log("PR差分分類の予測", plan.prFlags.join(" ") || "該当フラグなし", "（実際のPR差分で再判定。常設検査は別）");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length > 3) throw Error("npm run check:plan -- 開始SHA");
    showLocalPlan(process.argv[2]);
  } catch (error) {
    console.error("検査範囲を判定できません。起点と差分を確認してください。", error.message);
    process.exitCode = 1;
  }
}
