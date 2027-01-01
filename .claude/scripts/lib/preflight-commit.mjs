#!/usr/bin/env node
/**
 * commit 前の高速プリフライト — blocker を「一度に全部」出す。
 *
 * ★なぜ要るか (2026-08-20 の実測):
 *   pre-commit フックは直列 all-or-nothing で 2 分超かかる。blocker が 1 つ出ると
 *   全体が abort するので、「直す → 再実行 → 次の blocker が出る」を繰り返すことになる。
 *   実際に develop のマージで 3 サイクル・十数分を検査待ちに使った。3 つの blocker は
 *   最初から同時に存在していたので、並列に 1 回走らせれば 1 サイクルで済んだ。
 *
 * ★このスクリプトは pre-commit の代替ではない。
 *   pre-commit が持つ深い検査 (型チェック・docs governance・画像 pipeline 等) は
 *   ここには無い。ここにあるのは「速くて・決定的で・実際によく引っかかる」3 つだけ。
 *   通ったからといって commit が通る保証はしない (逆に、ここで落ちれば確実に落ちる)。
 *
 * ★失敗しても止まらない: 全ゲートを最後まで走らせて結果をまとめて出す。
 *   これが本スクリプトの存在理由なので、fail-fast へ変えてはならない。
 *
 * ★--pr モード (2026-09-06 追加。実測に基づく):
 *   PR CI の静的検査は job 内で**直列**に回り、最初の失敗で残りを実行しない
 *   (2026-09-18 に Static Gates / Contract Tests / Catalog Gates の 3 job へ分割したが、各 job 内は直列のまま)。
 *   2026-09-06 の develop→main で 6 個の生成物が同時に古くなっていたが、1 回の CI が
 *   1 個しか報告しないため往復が 8 回 (1 回あたり検査 6 分 + 事前 commit 5 分) 発生した。
 *   6 個は互いに独立で、まとめて分かれば 1 回で済んだ。
 *
 *   --pr は「指標や記事の母集団が変わると連鎖して古くなる生成物」の鮮度ゲートと共有UI契約を
 *   並列で回し、落ちたもの全部を 1 回で出す。CI と同じコマンドを呼ぶので判定は一致する。
 *   ネットワーク (R2 公開 URL) を使うゲートを含むので commit ごとではなく push 前に使う。
 *
 * ★--pr の gate 一覧は registry 由来 (2026-09-24、CI-SPEED-PREFLIGHT-PR-REGISTRY-01 恒久案):
 *   `.claude/config/quality-gates.json` の `blocking: true` かつ `trigger` に `pull_request` を
 *   含む gate を SSOT として自動で組み込む。手書き一覧は「登録したのに反映を忘れる」ドリフトが
 *   必ず起きる (PR #974 で実測: 落ちた 4 gate がどれも手書き一覧に無かった)。
 *   `networkOrSecrets: "none"` の gate だけを既定に含め、network / secrets を要する gate
 *   (docs-links 等) は `--with-network` を付けたときだけ追加で走る。
 *
 * 使い方:
 *   node .claude/scripts/lib/preflight-commit.mjs                 # staged ファイルを対象
 *   node .claude/scripts/lib/preflight-commit.mjs --all           # リポジトリ全体を lint
 *   node .claude/scripts/lib/preflight-commit.mjs --pr             # push 前: 生成物の鮮度ゲート (offline)
 *   node .claude/scripts/lib/preflight-commit.mjs --pr --with-network  # 上記 + network/secrets 要ゲート
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";

const execFileAsync = promisify(execFile);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

// ★2 つの root を混同しない (2026-08-20 に自テストが実バグとして検出した):
//   REPO_ROOT = チェッカー本体の在り処。**必ずこのファイルの位置から解決する**
//               (cwd 由来にすると実行ディレクトリ次第で壊れる)。
//   SCAN_ROOT = 検査対象。STATS47_SCAN_ROOT で差し替えられる (テスト・別チェックアウト用)。
//               CLAUDE_PROJECT_DIR は読まない: worktree のセッションではその変数が別の作業ツリーを指し、
//               手元の変更ではなく別の作業ツリーを検査して通ったと報告する (CI-TOOLING-FOLLOWUP-02)。
//               check-*.cjs も同じ変数だけを読む (check-scan-root.test.cjs が固定する)。
// 両者を 1 変数にすると、STATS47_SCAN_ROOT を設定した瞬間に自分のチェッカーを見失い、
// 「チェッカーが落ちた」を「違反を検出した」と取り違える (実際にそう動いていた)。
const REPO_ROOT = path.resolve(SCRIPT_DIR, "..", "..", "..");
const SCAN_ROOT = process.env.STATS47_SCAN_ROOT || REPO_ROOT;
const WEB_DIR = path.join(SCAN_ROOT, "apps", "web");
const checker = (name) => path.join(REPO_ROOT, ".claude/scripts/lib", name);

const GREEN = "[0;32m";
const RED = "[0;31m";
const YELLOW = "[1;33m";
const DIM = "[2m";
const NC = "[0m";

/** Windows の npm/npx は .cmd をshell実行せず、NodeからCLI本体を直接呼ぶ。 */
export function resolveInvocation(
  command,
  args,
  {
    platform = process.platform,
    npmExecPath = process.env.npm_execpath,
    nodeExecPath = process.execPath,
  } = {},
) {
  if (platform !== "win32" || (command !== "npm" && command !== "npx")) {
    return { command, args };
  }
  // テストを Linux 上で実行しても Windows のパス規則で解決する。
  // ホスト OS の path.dirname を使うと `C:\\...` が単一ファイル名として扱われる。
  const windowsPath = path.win32;
  const npmCli = npmExecPath || windowsPath.join(windowsPath.dirname(nodeExecPath), "node_modules", "npm", "bin", "npm-cli.js");
  const cli = command === "npx" ? windowsPath.join(windowsPath.dirname(npmCli), "npx-cli.js") : npmCli;
  return { command: nodeExecPath, args: [cli, ...args] };
}

/** 実行して {ok, output} を返す。throw しない (1 つの失敗で他を止めないため)。 */
async function tryRun(command, args, options = {}) {
  try {
    const invocation = resolveInvocation(command, args);
    const { stdout, stderr } = await execFileAsync(invocation.command, invocation.args, {
      cwd: SCAN_ROOT,
      maxBuffer: 32 * 1024 * 1024,
      ...options,
    });
    return { ok: true, output: `${stdout}${stderr}` };
  } catch (error) {
    return { ok: false, output: `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}` };
  }
}

/**
 * registry ("&&" 連結コマンド) をシェル経由で順に実行する。1 つ落ちたら以降を止める
 * (既存の Quality Gate Ratchet 手書き実装と同じ「途中で止める」意味論を踏襲)。
 * shell:true を使うので Windows でも npm/npx/node の解決を resolveInvocation に頼らず OS に任せられる。
 */
async function tryRunShell(command) {
  try {
    const { stdout, stderr } = await execFileAsync(command, [], {
      cwd: SCAN_ROOT,
      maxBuffer: 32 * 1024 * 1024,
      shell: true,
    });
    return { ok: true, output: `${stdout}${stderr}` };
  } catch (error) {
    return { ok: false, output: `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}` };
  }
}

async function runRegistryCommand(command) {
  const steps = command.split(/\s+&&\s+/);
  let result = { ok: true, output: "" };
  for (const step of steps) {
    result = await tryRunShell(step.trim());
    if (!result.ok) return result;
  }
  return result;
}

/**
 * CI-SPEED-PREFLIGHT-PR-REGISTRY-01 (恒久案、2026-09-24):
 * `quality-gates.json` (.claude/config/quality-gates.json) を SSOT として --pr のゲート一覧を導出する。
 * 手書き 19 件は手同期のたびにドリフトする (memory `feedback_hand_synced_duplication`。PR #974 で実測)。
 *
 * 判定: `blocking: true` かつ `trigger` に `pull_request` を含む gate。
 *   - `networkOrSecrets: "none"` → --pr の既定セットに自動で入る (offline)
 *   - それ以外 (network / secrets 要) → 既定では走らせず `--with-network` で opt-in
 *
 * `affiliate-compliance` / `affiliate-relevance` は registry 上は
 * `scheduled-network-and-secrets` (schedule トリガーの `--live` 相当を想定した分類) だが、
 * PR で実際に使う `--check` は offline (audit-affiliate-compliance.ts 冒頭コメント参照)。
 * 二重実行を避けるため、この 2 id は registry 由来の network セットから除外し、
 * 既存の手書き「Affiliate Compliance」ゲート (--check、無条件実行) に一本化する。
 */
const REGISTRY_MANUAL_NETWORK_GATE_IDS = new Set(["affiliate-compliance", "affiliate-relevance"]);
/**
 * 他の gate を自分で走らせて所要時間を測る gate。preflight は gate を並列に回すので、
 * ここに混ぜると自分の並列負荷で予算を超えて落ちる (2026-09-25 PR #1024 の CI で
 * docs-links 8.9s / asset-policy 20.2s を計測して失敗)。CI は pr-quality-check.yml の
 * 単独 step で測る。
 */
export const REGISTRY_TIMING_GATE_IDS = new Set(["runtime-budget"]);

export function partitionRegistryGates(registry) {
  const eligible = (registry.gates ?? []).filter(
    (gate) => gate.blocking === true && Array.isArray(gate.trigger) && gate.trigger.includes("pull_request"),
  );
  const offline = eligible.filter(
    (gate) => gate.networkOrSecrets === "none" && !REGISTRY_TIMING_GATE_IDS.has(gate.id),
  );
  const network = eligible.filter(
    (gate) => gate.networkOrSecrets !== "none" && !REGISTRY_MANUAL_NETWORK_GATE_IDS.has(gate.id),
  );
  return { offline, network };
}

export function registryGateToPrGate(gate) {
  return {
    name: gate.id,
    why: `registry gate (${gate.owner} / ${gate.scope.join(",")})`,
    run: () => runRegistryCommand(gate.command),
    hint: gate.command,
  };
}

function loadQualityGatesRegistry() {
  const registryPath = path.join(REPO_ROOT, ".claude/config/quality-gates.json");
  return JSON.parse(fs.readFileSync(registryPath, "utf8"));
}

export const { offline: REGISTRY_OFFLINE_GATES, network: REGISTRY_NETWORK_GATES } = partitionRegistryGates(
  loadQualityGatesRegistry(),
);

/** staged な apps/web の TS/TSX を返す。--all なら null (= 全体 lint)。 */
async function stagedWebFiles() {
  const { ok, output } = await tryRun("git", ["diff", "--cached", "--name-only", "--diff-filter=ACM"]);
  if (!ok) return [];
  return output
    .split(/\r?\n/)
    .filter((line) => /^apps\/web\/src\/.*\.(ts|tsx)$/.test(line))
    .map((line) => line.replace(/^apps\/web\//, ""));
}

async function eslintGate(all) {
  if (all) {
    const result = await tryRun("npm", ["run", "lint"]);
    return { ...result, hint: "cd apps/web && npx eslint <file> --fix" };
  }
  const files = await stagedWebFiles();
  if (files.length === 0) {
    return { ok: true, output: "staged な apps/web/src の TS/TSX なし", skipped: true };
  }
  const result = await tryRun("npx", ["eslint", ...files], { cwd: WEB_DIR });
  return { ...result, hint: `cd apps/web && npx eslint ${files[0]} --fix` };
}

/**
 * push 前ゲート (--pr)。CI の Static Gates と同じコマンドを呼ぶ。
 *
 * 選定基準は「指標・記事の母集団が変わると連鎖して古くなる生成物」。
 * 2026-09-06 の 8 往復で実際に落ちたものを起点に、同じ連鎖に属するものを揃えた:
 *   指標を足す/止める → registry / known-ranking-keys / sitemap / polarity / survey taxonomy /
 *   theme catalog / area databook / topic catalog が順に古くなる。
 * 重い vitest・playwright・coverage は含めない (push 前に 1 分で終わることを優先する)。
 */
export const PR_GATES = [
  // Card Census / Ad Placement / Static Accessibility / Repo Hygiene / Quality Gate Ratchet 4種 /
  // Checker Wiring / Workspace Contract は 2026-09-24 に registry 由来 (REGISTRY_OFFLINE_GATES、
  // 下の spread) へ置換した。手書きの重複を残すと二重実行になるためここでは定義しない。
  {
    name: "Metric Registry",
    why: "metric を足す/消すと registry-source.ts が古くなる",
    run: () => tryRun("npm", ["run", "build:registry", "--workspace=@stats47/data-configs", "--", "--check"]),
    hint: "npm run build:registry --workspace=@stats47/data-configs",
  },
  {
    // CI では Unit Tests (packages) の estat-provenance-fresh.test.ts で初めて分かり、2026-11-12・11-23 に PR で落ちた
    name: "Estat Provenance",
    why: "指標の出典・補助の出典を変えると、統計表 ID → 調査の辞書 (estat-provenance.generated.json) が古くなる",
    run: () => tryRun("npx", ["tsx", "scripts/ssds/build-estat-provenance.ts", "--check"], { cwd: path.join(SCAN_ROOT, "packages", "data-configs") }),
    hint: "npm run metrics:regen-derived",
  },
  {
    name: "Category Keys",
    why: "カテゴリマスタ (categories.json) を変えると CategoryKey の型 (category-keys.generated.ts) が古くなる",
    run: () => tryRun("npm", ["run", "build:category-keys", "--workspace=@stats47/data-configs", "--", "--check"]),
    hint: "npm run build:category-keys --workspace=@stats47/data-configs",
  },
  {
    name: "Metric Config / Years",
    why: "category・unit・年の 4 桁正規化",
    run: async () => {
      const a = await tryRun("npm", ["run", "validate:config", "--workspace=@stats47/data-configs"]);
      if (!a.ok) return a;
      return tryRun("npm", ["run", "validate:years", "--workspace=@stats47/data-configs"]);
    },
    hint: "metric config を是正する (.claude/rules/metric-config-standards.md)",
  },
  {
    name: "Colorscheme Polarity",
    why: "新 metric に極性が無いと未割当ラチェットが増える",
    run: () => tryRun("npm", ["run", "validate:polarity", "--workspace=@stats47/data-configs"]),
    hint: `${datasetDir("metrics.definitions")}/policy/polarity.ts に根拠つきで収載し MIN_POLARITY_COVERAGE を上げる`,
  },
  {
    name: "Theme Catalog",
    why: "evidenceTopics / chart を足すと生成物が古くなる",
    run: async () => {
      const a = await tryRun("npm", ["run", "validate:catalog", "--workspace=@stats47/data-configs"]);
      if (!a.ok) return a;
      return tryRun("npm", ["run", "generate:catalog", "--workspace=@stats47/data-configs", "--", "--check"]);
    },
    hint: "npm run generate:catalog --workspace=@stats47/data-configs",
  },
  {
    name: "Theme Dependency Mirror",
    why: "ThemeCatalog の依存ミラー",
    run: () => tryRun("npx", ["tsx", "packages/data-configs/scripts/generate-theme-dependency-mirror.ts", "--check"]),
    hint: "同スクリプトを --check なしで実行",
  },
  {
    name: "R2 Keys Mirror",
    why: "R2 のキーの正典と鏡のずれ",
    run: () => tryRun("npx", ["tsx", "packages/r2-storage/scripts/generate-r2-keys-mirror.ts", "--check"]),
    hint: "同スクリプトを --check なしで実行",
  },
  {
    name: "Year Code Mirror",
    why: "e-Stat 年コードの正典と鏡のずれ",
    run: () => tryRun("node", ["--import", "tsx", "packages/data-configs/scripts/generate-year-code-mirror.ts", "--check"]),
    hint: "同スクリプトを --check なしで実行",
  },
  {
    name: "Unit Semantics Mirror",
    why: "単位セマンティクスの正典と鏡のずれ",
    run: () => tryRun("npx", ["tsx", "packages/data-configs/scripts/generate-unit-semantics-mirror.ts", "--check"]),
    hint: "同スクリプトを --check なしで実行",
  },
  {
    name: "Area Databook",
    why: "テンプレ・editorial と生成物のずれ",
    run: async () => {
      const a = await tryRun("npm", ["run", "validate:area-databook", "--workspace=@stats47/data-configs"]);
      if (!a.ok) return a;
      return tryRun("npm", ["run", "generate:area-databook", "--workspace=@stats47/data-configs", "--", "--check"]);
    },
    hint: "npm run generate:area-databook --workspace=@stats47/data-configs",
  },
  {
    name: "Topic Catalog",
    why: "topic 定義の実在・重複",
    run: () => tryRun("npm", ["run", "validate:topics", "--workspace=@stats47/data-configs"]),
    hint: "topic catalog を是正する",
  },
  {
    name: "Survey Taxonomy",
    why: "active metric 数が変わると taxonomy state が drift する",
    run: () => tryRun("npx", ["tsx", "packages/ranking/src/scripts/audit-survey-taxonomy.ts", "--offline", "--check"]),
    hint: `npx tsx packages/ranking/src/scripts/audit-survey-taxonomy.ts --json ${datasetDir("surveys.portfolio")}/taxonomy.json`,
  },
  {
    // main PR の CI (pr-quality-check.yml) にしか無く、家計調査の表を足した PR が main PR で初めて落ちた (2026-11-02 PR #1211)
    name: "Kakei Ledger / Lenses",
    why: "家計調査の指標・表を足すと、品目分類・表の台帳・切り口台帳の整合が崩れる",
    run: async () => {
      for (const script of ["estat:kakei-classification:check", "estat:kakei-ledger:check", "surveys:lenses:check"]) {
        const result = await tryRun("npm", ["run", script]);
        if (!result.ok) return result;
      }
      return { ok: true, output: "家計調査の品目分類・表の台帳・切り口台帳 すべて整合" };
    },
    hint: "npm run estat:kakei-ledger:build で台帳を作り直し、新しい表は decisions.json と切り口台帳に載せる",
  },
  {
    name: "SSDS Year Format",
    why: "SSDS の指標を足す・yearFormat を変えると、定義の期間から決めた年の区切りと食い違う",
    run: () => tryRun("npm", ["run", "estat:ssds-year-format:check"]),
    hint: `${datasetDir("metrics.definitions")}/<key>.ts の yearFormat を表示された区切りに直す (根拠は npx tsx .claude/scripts/estat/check-ssds-year-format.ts --explain <key>)`,
  },
  {
    name: "Estat Year Decisions",
    why: "理由があって外した年を、値の照合だけで指標へ戻すと、対象や定義の違う値が混ざる",
    run: () => tryRun("npm", ["run", "estat:year-decisions:check"]),
    hint: `${datasetPath("estat.year-decisions")} の理由を読む。戻すと決めたら台帳の年を消し、そうでなければ指標の years から外す`,
  },
  {
    name: "SSDS Level Coverage",
    why: "市区町村の表だけを出典にした指標を足すと、都道府県ランキングが作られないまま残る",
    run: () => tryRun("npm", ["run", "estat:ssds-level:check"]),
    hint: "出典を都道府県の表にして entities を [\"prefecture\", \"city\"] にする (表示された表の ID と項目コードを使う)。都道府県版を作って解消したなら node .claude/scripts/estat/check-ssds-level-coverage.mjs --shrink",
  },
  {
    name: "Sitemap / Tag Keys",
    why: "公開記事の増減で sitemap・tag・prominence が古くなる (R2 実測)",
    run: async () => {
      for (const script of [
        "generate-sitemap-blog-entries.ts",
        "generate-known-tag-keys.ts",
        "generate-unpublished-blog-slugs.ts",
        "generate-ranking-prominence.ts",
      ]) {
        const r = await tryRun("npx", ["tsx", `scripts/${script}`, "--check"], { cwd: WEB_DIR });
        if (!r.ok) return { ...r, hint: `cd apps/web && npx tsx scripts/${script}` };
      }
      return { ok: true, output: "sitemap / tag / prominence すべて最新" };
    },
  },
  {
    name: "Affiliate Compliance",
    why: "直接配置台帳・blog 関連性の構造 error (ネットワーク不要の --check)",
    run: async () => {
      for (const script of ["audit-affiliate-compliance.ts", "audit-affiliate-relevance.ts"]) {
        const r = await tryRun("npx", ["tsx", `.claude/scripts/ads/${script}`, "--check"]);
        if (!r.ok) return { ...r, hint: `npx tsx .claude/scripts/ads/${script} --check` };
      }
      // pr-quality-check.yml の Affiliate Compliance step と同じ在庫整合 (vertical・実験・offer profile)。R2 には書かない
      const inventory = await tryRun(
        "npx",
        ["tsx", "apps/web/scripts/export-affiliate-ads-snapshot.ts", "--validate-only"],
        { env: { ...process.env, NODE_OPTIONS: "--conditions react-server" } },
      );
      if (!inventory.ok) {
        return {
          ...inventory,
          hint: 'NODE_OPTIONS="--conditions react-server" npx tsx apps/web/scripts/export-affiliate-ads-snapshot.ts --validate-only',
        };
      }
      return { ok: true, output: "affiliate compliance / relevance / inventory OK" };
    },
  },
  {
    name: "Business Plan",
    why: `KPI の定義 (metrics.json) を変えると生成物 ${datasetDir("business-plan.state")}/kpi-tree.json が古くなる (2026-10-06 に 2 回 CI で落ちた)`,
    run: () => tryRun("npm", ["run", "business-plan:check"]),
    hint: "npm run business-plan:build-state (生成物のうち kpi-tree.json だけを commit する)",
  },
  // registry (.claude/config/quality-gates.json) の trigger:pull_request かつ
  // networkOrSecrets:none な blocking gate を全件含める (CI-SPEED-PREFLIGHT-PR-REGISTRY-01 恒久案)。
  // Card Census / Ad Placement / Static Accessibility / Repo Hygiene / Quality Gate Ratchet 4種 /
  // Checker Wiring / Workspace Contract はここに含まれる (registry の id がそのまま gate 名になる)。
  ...REGISTRY_OFFLINE_GATES.map(registryGateToPrGate),
  {
    name: "main 先行チェック",
    why: "main が develop 非経由で進むと PR が競合する (branch-workflow.md の同期規約)",
    // push 前に人へ知らせるためのゲート。develop-quality-gate の中で走らせると dependabot の
    // main 直行 merge のたびに develop が赤になるだけなので CI では外す。
    skipInCi: true,
    run: async () => {
      const fetched = await tryRun("git", ["fetch", "origin", "main", "develop", "--quiet"]);
      if (!fetched.ok) return { ok: true, output: "origin へ到達できないので判定を見送る", skipped: true };
      // commit 数ではなく**内容の差分**で判定する。
      // main には cron が state を書き戻すので、commit 数だけ見ると毎回赤くなり無視される。
      // 実際に PR を壊すのは code / rules / docs の乖離なので、記録 (data/) と作業状態 (.claude/state/) は除く。
      const { ok, output } = await tryRun("git", [
        "diff",
        "--name-only",
        // merge-base→main の片側だけを見る。tip同士ではdevelopだけの変更も未同期と誤認する。
        "origin/develop...origin/main",
      ]);
      if (!ok) return { ok: true, output: "比較できないので見送る", skipped: true };
      const files = output.split(/\r?\n/).filter(Boolean);
      const substantive = files.filter((f) => !f.startsWith(".claude/state/") && !f.startsWith("data/"));
      if (substantive.length === 0) {
        const note = files.length === 0 ? "main 由来の未同期変更なし" : `main 側は cron の記録の書き戻し ${files.length} 件のみ`;
        return { ok: true, output: note };
      }
      return {
        ok: false,
        output: [`main に develop 非経由の変更が ${substantive.length} 件ある:`, ...substantive.slice(0, 12)].join("\n"),
      };
    },
    hint: "git switch develop && git merge origin/main してから push する (merge の後に rebase しない)",
  },
];

/**
 * 手元の node_modules が lockfile より古いかを調べる (LOCAL-DEPS-STALE-WARN-01)。
 * 2026-10-21 に Mac の node_modules が古い lockfile のままで、eslint 依存のテストが手元だけ落ち、
 * 原因を取り違えた (CI は npm ci で揃う)。install は他セッションと排他なので自動では走らせず、知らせるだけ。
 * 入力は package-lock.json と node_modules/.package-lock.json の `packages`。
 * 他 OS 向けの任意依存 (optional) と peer、workspace のリンクは手元に無くて正しいので数えない。
 */
export function findStaleInstalledDeps(lockPackages, installedPackages) {
  const stale = [];
  for (const [key, locked] of Object.entries(lockPackages ?? {})) {
    if (!key || !locked?.version || locked.link) continue;
    const installed = installedPackages?.[key];
    if (!installed) {
      if (!locked.optional && !locked.peer) stale.push(`${key}: 未導入 (lock ${locked.version})`);
      continue;
    }
    if (installed.version !== locked.version) stale.push(`${key}: 導入 ${installed.version} / lock ${locked.version}`);
  }
  return stale;
}

function installedDepsGate() {
  const readPackages = (file) => JSON.parse(fs.readFileSync(path.join(SCAN_ROOT, file), "utf8")).packages;
  let stale;
  try {
    stale = findStaleInstalledDeps(readPackages("package-lock.json"), readPackages("node_modules/.package-lock.json"));
  } catch (error) {
    return { ok: true, output: `lockfile を読めないので判定を見送る (${error.message})`, skipped: true };
  }
  if (stale.length === 0) return { ok: true, output: "node_modules は lockfile と一致" };
  return { ok: false, output: [`lockfile と食い違う依存が ${stale.length} 件:`, ...stale.slice(0, 10)].join("\n") };
}

const GATES = [
  {
    name: "Installed Deps",
    why: "node_modules が lockfile より古いと手元だけテストが落ち、原因を取り違える",
    // CI は毎回 npm ci で揃うので見ない。
    skipInCi: true,
    run: async () => installedDepsGate(),
    hint: "npm install を実行する (他セッションと同時に install しない。.claude/rules/local-environment.md)",
  },
  {
    name: "ESLint",
    why: "import/order・no-duplicate-imports・set-state-in-effect 等",
    run: (all) => eslintGate(all),
  },
  {
    name: "Image Routes",
    why: "AI で描く画像は config/image-generation-routes.json の経路だけ。画像 API の直接呼び出しを増やさない",
    run: () => tryRun("node", [checker("check-image-generation-routes.mjs")]),
    hint: "Codex の経路を使う。例外は config/image-generation-routes.json の登録と撤去カードが要る",
  },
  {
    name: "Env Registry",
    why: "新規 process.env は config/env-registry.json への登録が必須",
    run: () => tryRun("node", [checker("check-env-registry.cjs")]),
    hint: "検出された変数名を config/env-registry.json の variables へ追加する",
  },
  {
    name: "Maintenance Debt",
    why: "無根拠 TODO / 削除条件のない legacy / 永続 D1 runtime の新規増加",
    run: () => tryRun("node", [checker("check-maintenance-debt.cjs"), "--baseline"]),
    hint: "実修正 (期限・削除条件を書く / backlog 化) か、誤検知ならチェッカー側のルール修正",
  },
];

/**
 * working tree 全体を走査するゲートを、staged な apps/web/src の TS/TSX が無い commit では skip する。
 *
 * Card Census / Ad Placement は `fs.readdirSync` で apps/web/src を丸ごと読むため、別セッションが
 * unstaged で編集中の未登録 *Card が、docs だけの commit を止めていた (2026-09-16、
 * PRECOMMIT-STAGED-SCOPE-01)。staged に対象ファイルがある commit の検査強度は落とさない。
 * `--pr` (`preflight:pr`) と CI は従来どおり全体走査のまま (このラッパーを通さない)。
 */
export function stagedWebScoped(gate, listStaged = stagedWebFiles) {
  return {
    ...gate,
    stagedWebScoped: true,
    run: async () => {
      const files = await listStaged();
      if (files.length === 0) {
        return { ok: true, output: "staged な apps/web/src の TS/TSX なし (working tree 走査を見送る)", skipped: true };
      }
      return gate.run();
    },
  };
}

// Same gate objects as --pr where applicable; the commit hook keeps its scoped gates.
// 2026-09-24: registry 由来化で PR_GATES 側の名前が "Card Census" / "Ad Placement" / "Repo Hygiene" から
// registry id ("card-census" / "ad-placement" / "repository-hygiene") へ変わったため、ここも追従する。
export const COMMIT_GATES = [
  ...PR_GATES.filter((gate) => ["card-census", "ad-placement"].includes(gate.name)).map((gate) => stagedWebScoped(gate)),
  ...PR_GATES.filter((gate) => gate.name === "repository-hygiene"),
  { name: "Design System", run: () => tryRun("npm", ["run", "design-system:check"], { cwd: WEB_DIR }) },
  { name: "Source Vault", run: () => tryRun("npm", ["run", "source-vault:check"]) },
  ...[
    ["R2 Route SSG", "check-r2-route-ssg.cjs", []],
    ["Value Format", "check-value-format.cjs", ["--baseline"]],
  ].map(([name, script, args]) => ({ name, run: () => tryRun("node", [checker(script), ...args]) })),
];

// 空いた枠から次のゲートを実行する。遅いゲートを含む一組の終了待ちを作らない。
export async function runGates(gates, all, concurrency) {
  const results = new Array(gates.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, gates.length) }, async () => {
    while (next < gates.length) {
      const index = next++;
      const gate = gates[index];
      const started = Date.now();
      try {
        results[index] = { gate, result: await gate.run(all) };
      } catch (error) {
        results[index] = { gate, result: { ok: false, output: String(error) } };
      }
      results[index].result.durationMs = Date.now() - started;
    }
  }));
  return results;
}

async function main() {
  const all = process.argv.includes("--all");
  const pr = process.argv.includes("--pr");
  const withNetwork = process.argv.includes("--with-network");
  const commitStatic = process.argv.includes("--commit-static");
  // --with-network: registry gate で trigger:pull_request だが networkOrSecrets が none でないもの
  // (docs-links 等) を追加で opt-in する。push 前ではなく明示要求時だけ走らせる。
  const prSelected = withNetwork ? [...PR_GATES, ...REGISTRY_NETWORK_GATES.map(registryGateToPrGate)] : PR_GATES;
  const selected = commitStatic ? COMMIT_GATES : pr ? prSelected : GATES;
  const gates = process.env.CI ? selected.filter((gate) => !gate.skipInCi) : selected;
  const started = Date.now();

  const label = commitStatic ? "commit 共通静的検査" : pr ? "push 前プリフライト (生成物の鮮度)" : "プリフライト";
  console.log(`${GREEN}🚀 ${label} — ${gates.length} ゲートを並列実行${NC}${all ? " (--all)" : ""}\n`);

  // ★並列。1 つ落ちても他を止めない (まとめて出すのが本スクリプトの目的)。
  // Collect every failure while bounding local peak memory, including PR gates.
  // CI は絞る。指標が 1.9 万件になり 1 本が 0.5GB 近く使うので、72 本を同時に走らせると
  // 実行機 (16GB) に途中で止められた (2026-12-31 run 52908033401、exit 143)。
  // 8 本でも開始 8 秒で空きが 13.9GB から 10.4GB へ減った直後に止められた (2027-01-01 run 53069280446) ので、コア数と同じ 4 本にする。
  const concurrency = process.env.CI && !commitStatic ? 4 : 2;
  // CI の実行機が途中で止まると (exit 143) 結果が 1 つも残らないので、どの検査の途中だったかと空きメモリを先に出す
  const trace = (mark, gate) => console.log(`${DIM}${mark} ${gate.name} (${Math.round((Date.now() - started) / 1000)}s・空き ${(os.freemem() / 2 ** 30).toFixed(1)}GB)${NC}`);
  const traced = !process.env.CI ? gates : gates.map((gate) => ({ ...gate, run: async (a) => {
    trace("開始", gate);
    try { return await gate.run(a); } finally { trace("終了", gate); }
  } }));
  const results = await runGates(traced, all, concurrency);

  const failed = [];
  for (const { gate, result } of results) {
    if (result.skipped) {
      console.log(`${DIM}⊘ ${gate.name} — ${result.output}${NC}`);
    } else if (result.ok) {
      console.log(`${GREEN}✅ ${gate.name}${NC} (${(result.durationMs / 1000).toFixed(1)}s)`);
    } else {
      console.log(`${RED}❌ ${gate.name}${NC} ${DIM}(${gate.why})${NC}`);
      failed.push({ gate, result });
    }
  }

  const elapsed = ((Date.now() - started) / 1000).toFixed(1);

  if (failed.length === 0) {
    console.log(`\n${GREEN}✅ ${label}通過 (${elapsed}s)${NC}`);
    console.log(
      pr
        ? `${DIM}※ 重い検査 (型 / build / vitest / coverage / e2e) はここには無い。CI が権威。${NC}`
        : `${DIM}※ pre-commit の深い検査 (型 / docs / 画像 pipeline) はここには無い。${NC}`,
    );
    return;
  }

  console.log(`\n${RED}✗ ${failed.length} / ${gates.length} ゲートが失敗 (${elapsed}s)${NC}`);
  for (const { gate, result } of failed) {
    console.log(`\n${YELLOW}── ${gate.name} ──${NC}`);
    const lines = result.output.split(/\r?\n/).filter(Boolean);
    lines.slice(0, 25).forEach((line) => console.log(`  ${line}`));
    if (lines.length > 25) console.log(`  ${DIM}… 他 ${lines.length - 25} 行${NC}`);
    const hint = result.hint ?? gate.hint;
    if (hint) console.log(`  ${YELLOW}💡 ${hint}${NC}`);
  }
  console.log(`\n${YELLOW}上記を全部直してから commit すると、pre-commit の再実行サイクルを節約できる。${NC}`);
  process.exitCode = 1;
}

// ESM のエントリポイント判定は pathToFileURL 経由 (Windows で文字列連結は必ず不一致になる。
// 正典: .claude/rules/local-environment.md「file:// URL を文字列連結しない」)。
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
