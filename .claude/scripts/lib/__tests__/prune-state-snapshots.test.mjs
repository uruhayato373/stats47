import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { DATASETS, datasetDir } from "../../../../config/datasets.mjs";
import { patternToRegExp } from "../check-datasets.mjs";

import {
  RETENTION_POLICIES,
  pruneScope,
  selectSnapshotsToPrune,
} from "../prune-state-snapshots.mjs";

test("辞書順で古い snapshot だけを選び、LATEST/history は触らない", () => {
  const files = [
    "LATEST.md",
    "history.csv",
    "2026-08-02.json",
    "2026-08-01.json",
    "invalid.json",
  ];
  assert.deepEqual(
    selectSnapshotsToPrune(files, RETENTION_POLICIES["gsc-ui-audits"].pattern, 1),
    ["2026-08-01.json"],
  );
});

test("scope外の state を削除しない", () => {
  const root = mkdtempSync(join(tmpdir(), "stats47-state-retention-"));
  const directory = join(root, RETENTION_POLICIES["gsc-ui-audits"].directory);
  mkdirSync(directory, { recursive: true });
  for (let day = 1; day <= 10; day++) {
    writeFileSync(join(directory, `2026-08-${String(day).padStart(2, "0")}.json`), "x");
  }
  writeFileSync(join(directory, "history.csv"), "history");
  writeFileSync(join(directory, "LATEST.md"), "latest");

  const result = pruneScope("gsc-ui-audits", { root });
  assert.deepEqual(result.removed, ["2026-08-01.json", "2026-08-02.json"]);
  assert.deepEqual(readdirSync(directory).sort(), [
    "2026-08-03.json",
    "2026-08-04.json",
    "2026-08-05.json",
    "2026-08-06.json",
    "2026-08-07.json",
    "2026-08-08.json",
    "2026-08-09.json",
    "2026-08-10.json",
    "LATEST.md",
    "history.csv",
  ]);
});

test("keep=0 を拒否して全削除を防ぐ", () => {
  assert.throws(
    () => selectSnapshotsToPrune(["2026-08-01.csv"], /\.csv$/, 0),
    /1以上/,
  );
});

test("GSC の週次 snapshot はどの寿命 policy も消さない (長期の需要推移に使う)", () => {
  const gsc = datasetDir("gsc.snapshots");
  assert.deepEqual(
    Object.entries(RETENTION_POLICIES).filter(([, p]) => p.directory === gsc).map(([name]) => name),
    [],
  );
});

test("ディレクトリ scope はディレクトリごと消し、存在しない scope は空扱い", () => {
  const root = mkdtempSync(join(tmpdir(), "stats47-state-retention-dir-"));
  const directory = join(root, RETENTION_POLICIES["analytics-ga4"].directory);
  mkdirSync(directory, { recursive: true });
  for (let week = 1; week <= 28; week++) {
    const dir = join(directory, `2026-W${String(week).padStart(2, "0")}`);
    mkdirSync(dir);
    writeFileSync(join(dir, "queries.csv"), "q");
  }
  writeFileSync(join(directory, "README.md"), "keep");
  const result = pruneScope("analytics-ga4", { root });
  assert.deepEqual(result.removed, ["2026-W01", "2026-W02"]);
  assert.equal(readdirSync(directory).length, 27);
  assert.ok(readdirSync(directory).includes("README.md"));
  assert.deepEqual(pruneScope("releases", { root }).removed, []);
});

// 日付名で増え続ける state は「どの policy が消すか」を宣言していなければ追跡させない。
// 例外は (a) 人手 export で再生成できない恒久記録と、消さずに残す事業の記録 (data/)、(b) check-repo-hygiene.cjs の baseline に
// 載っている既存の直下ファイル (DATED_STATE_ARTIFACT)。新しい置き場を足すときはここか policy を更新する。
const PERMANENT_DATED_DIRS = [
  "data/gsc/coverage-drilldown", // GSC UI の手動 export (再取得不能)
  "data/gsc/snapshots", // GSC の週次生 CSV。長期の需要推移に使うため削除しない (2026-10-29 オーナー判断)
  "data/note/dashboard", // note ダッシュボードの baseline
  "data/themes/evidence", // テーマ品質の週次証拠 (theme-chart-audit が参照)
  ".claude/state/metrics/prompt-evals",
  "data/cloudflare/weekly-snapshots",
  "data/improvement/ga4-improvement/archive",
  "data/improvement/gsc-improvement/archive",
  // 以下は 2026-10-06 に data/ へ移した事業の記録。消さずに残す (data/ 全体を検査範囲にしたので宣言する)
  "data/affiliate", // GA4 アフィリエイト実測の 2026-08-28 までの追跡済み履歴 (以降は R2 state/ads/ga4-affiliate/)
  "data/effect-verdict", // 改善施策の効果判定の台帳
  "data/nsm/weekly-snapshots", // 週次収益 (NSM) の記録
  "data/products", // 商品の公開・準備の受領記録
  "data/reviews/weekly", // 週次レビュー
  "data/reviews/analyses", // 再利用する分析・提案の判断根拠
  "data/sns", // バズマップ投稿の流入計測
  "data/seo/rank-history", // キーワード改善サイクルの日次観測。保持期間は未決 (SEO サイクル側で決める)
  "data/seo/selections", // 同上の週ごとの対象選定。保持期間は未決
  "data/google-admin/audits", // GA4 の設定がいつ変わったかを追う履歴。週 25 KB なので削除しない (2026-11-04 オーナー判断)
  // 2026-11-14 に skill の reference/ から移した監査・レビューの記録。portfolio と実験台帳の evidenceRefs が個々のファイルを指すので
  // 件数では消さない。保持期間は未決 (未完了の対策をカードへ拾ってから全文を減らす判断が残っている)
  "data/themes/reviews",
  "data/themes/audits",
  "data/surveys/reviews",
  "data/surveys/audits",
  // 2026-11-14 に skill の reference/reports/ から移した定期レポート。SNS の 3 つ (週次・競合の定点観測・X の勝ち要因) は
  // 上の data/sns が覆う。週次レビューが最新を読み、前回との比較に過去分を使うので件数では消さない。保持期間は未決
  "data/blog/winning-pattern-reports",
  "data/blog/headless-runs", // ブログの自動執筆の実行記録。2026-12-29 に 1 つの CSV を日付ごとに分けた。消さずに残す
  // カタログが「一回きりの作業の記録」(kind: evidence) と宣言している置き場。定期的に増える置き場ではないので件数では消さない。
  // 2026-11-14 までは repo-hygiene の baseline (DATED_STATE_ARTIFACT) が寿命の宣言を兼ねていたが、
  // 衛生検査の対象から外れて「解消済み」になった行を baseline から外したので、ここで宣言する。
  "data/note/evidence", // note の一回きりの監査・更新・展開の記録 (note.operation-evidence)
  "data/geo/evidence", // Geo 分析の修復・監査・公開の記録 (geo.operation-evidence)
];
// 同じ理由で、置き場ごとではなくファイル名の先頭で宣言するもの (同じディレクトリに state の索引が同居している)
const PERMANENT_DATED_FILE_PREFIXES = [
  "data/content-operations/content-release-", // コンテンツ公開の検証記録 (content.release-evidence)
];

test("追跡中の日付名 state は必ず寿命 (policy / 恒久宣言 / baseline) を持つ", () => {
  const root = resolve(fileURLToPath(new URL("../../../..", import.meta.url)));
  const tracked = execFileSync(
    "git",
    ["ls-files", "-z", ".claude/state/metrics", "data/search-growth", ".claude/skills/analytics", "data"],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }, // data/ の一覧は指標の定義だけで 1MB (既定の上限) を超える
  )
    .split("\0")
    .filter(Boolean)
    .map((f) => f.split("\\").join("/"));
  // Authored configuration is permanent SSOT. Numeric cohorts such as
  // per-1000-14-19 in metric IDs must not be treated as dated operational state.
  // 2026-11-10 の台帳の整理で、指標の定義などの業務マスタは kind が config から master に変わった。
  // master も人が判断して変える恒久の正本なので、同じく対象外にする (config だけだと指標 3 件を日付名と誤検出する)。
  const AUTHORED_KINDS = new Set(["config", "master"]);
  const configPatterns = DATASETS.filter((dataset) => AUTHORED_KINDS.has(dataset.kind)).map((dataset) => patternToRegExp(dataset.path));
  const dated = tracked.filter((f) => !configPatterns.some((pattern) => pattern.test(f)) && (/\d{4}-(\d{2}-\d{2}|W\d{2})/.test(f.split("/").at(-1)) || /\/\d{4}-W\d{2}\//.test(f)));
  const inPolicy = (f) =>
    Object.values(RETENTION_POLICIES).some((p) => {
      const rel = relative(p.directory, f).split("\\").join("/");
      return !rel.startsWith("..") && p.pattern.test(rel.split("/")[0]);
    });
  const baseline = JSON.parse(readFileSync(join(root, ".claude/config/repo-hygiene-baseline.json"), "utf8"));
  const baselined = new Set(baseline.findings.filter((x) => x.code === "DATED_STATE_ARTIFACT").map((x) => x.file));
  const undeclared = dated.filter(
    (f) => !inPolicy(f) && !baselined.has(f) && !PERMANENT_DATED_DIRS.some((d) => f.startsWith(`${d}/`)) && !PERMANENT_DATED_FILE_PREFIXES.some((d) => f.startsWith(d)),
  );
  assert.deepEqual(undeclared, [], `寿命未宣言の日付名 state: ${undeclared.slice(0, 10).join(", ")}`);
});

test("R2 state/ へ移した生 snapshot (psi) は git の寿命の対象にしない", () => {
  assert.equal(Object.hasOwn(RETENTION_POLICIES, "psi"), false);
  assert.equal(DATASETS.find((d) => d.id === "psi.batch")?.r2State, "state/psi/");
});
