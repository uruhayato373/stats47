import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { localDiff, planLocalChecks } from "../plan-local-checks.mjs";
import { classifyPrQualityPaths } from "../plan-pr-quality.mjs";
import { datasetPath } from "../../../../../config/datasets.mjs";

test("空差分や文書の編集にビルド・全テストを足さない", () => {
  assert.deepEqual(planLocalChecks([]), { count: 0, scopes: [], hints: [], local: [], prFlags: [] });
  const docs = planLocalChecks(["CLAUDE.md", "packages/ops/README.md", "CLAUDE.md"]);
  assert.equal(docs.count, 2);
  assert.deepEqual(docs.local, ["npm run docs:fix", "npm run docs:check"]);
  assert.deepEqual(docs.scopes, []);
  assert.ok(!docs.prFlags.includes("tests"));
});

test("変更したworkspaceと利用側を区別し、PR分類は既存の判定と一致する", () => {
  const paths = ["apps/admin/src/app.tsx", "packages/types/src/item.ts", "packages/types/src/index.ts", "package-lock.json"];
  const plan = planLocalChecks(paths);
  assert.deepEqual(plan.scopes, ["apps/admin", "packages/types"]);
  assert.ok(plan.hints.some(h => h.includes("利用側")));
  assert.ok(plan.hints.some(h => h.includes("依存")));
  const ci = classifyPrQualityPaths(paths);
  assert.deepEqual(plan.prFlags, Object.keys(ci).filter(k => ci[k]));
});

test("複数担当の共通検査は1件に集約し、存在しない専用コマンドを提案しない", () => {
  const paths = ["data/a.json", "data/b.json", "contents/blog/a/article.md", datasetPath("agent.review-wiring")];
  const plan = planLocalChecks(paths);
  assert.deepEqual(plan.local, ["npm run docs:fix", "npm run docs:check", "npm run check-datasets", "npm run review-cadence:test"]);
  assert.ok(plan.hints.some(h => h.includes("出典")));
  assert.ok(planLocalChecks(paths, true).local.includes("npm run growth:test"));
});

test("コミット済みの改名、ステージ後の打消し、削除、未追跡を区別し、Gitを変更しない", t => {
  const dir = mkdtempSync(join(tmpdir(), "stats47-check-plan-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  const git = (...args) => execFileSync("git", args, { cwd: dir, env, encoding: "utf8" }).trim();
  const write = (name, value) => writeFileSync(join(dir, name), value);
  const commit = () => git("-c", "user.name=Fixture", "-c", "user.email=test@example.org", "-c", "commit.gpgSign=false", "commit", "-qm", "fixture");
  git("init", "-q");
  write("旧.md", "A");
  write("removed.js", "B");
  write("a.ts", "C");
  git("add", "--", "旧.md", "removed.js", "a.ts");
  commit();
  const base = git("rev-parse", "HEAD");
  renameSync(join(dir, "旧.md"), join(dir, "new.js"));
  git("add", "--", "旧.md", "new.js");
  commit();
  write("a.ts", "D");
  git("add", "--", "a.ts");
  write("a.ts", "C");
  rmSync(join(dir, "removed.js"));
  write("new file.ts", "E");
  const before = git("status", "--porcelain");
  assert.deepEqual(localDiff(dir).paths.sort(), ["a.ts", "new file.ts", "removed.js"]);
  assert.deepEqual(localDiff(dir, base).paths.sort(), ["a.ts", "new file.ts", "new.js", "removed.js", "旧.md"]);
  assert.throws(() => localDiff(dir, "--stat"));
  assert.equal(git("status", "--porcelain"), before);
});
