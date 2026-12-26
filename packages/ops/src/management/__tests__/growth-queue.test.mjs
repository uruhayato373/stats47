import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { advance, blockReasons, board, focusFrom, growthChecks, periodReport, weeksIn } from "../growth-queue.mjs";

const at = "2026-12-25T23:00:00.000Z";
const today = "2026-12-26";
const commit = "a".repeat(40);
const step = (events, id, action, extra = {}, focus = []) =>
  advance(events, { id, action, at, note: "証拠", ...extra }, focus);
const finish = (events, id) => step(step(events, id, "start"), id, "done", { commit });
const ready = finish([], "P0");

test("照合を飛ばさず、同一担当の二重着手と根拠のない完了を拒む", () => {
  assert.deepEqual(board([], today).next, ["P0"]);
  assert.throws(() => step([], "B1", "start"));
  const active = step(ready, "A1", "start");
  assert.throws(() => step(active, "A1", "start"));
  assert.throws(() => step(active, "A3", "start"));
  assert.throws(() => step(active, "A1", "done"));
  assert.throws(() => step(active, "A1", "save", { note: " " }));
  assert.throws(() => step(active, "B1", "done", { commit }));
  assert.throws(() => step(active, "A1", "partial", { commit }));
});

test("承認や観測で止めず、旧waitも期限前に着手できる", () => {
  const active = step(ready, "A1", "start");
  const until = "2027-01-31";
  assert.throws(() => step(active, "A1", "wait", { until }), /日付待ちは廃止/);
  for (const reason of ["approval", "observation", "review", "experiment", undefined]) {
    assert.throws(() => step(active, "A1", "block", { reason }), /実行不能の理由/);
  }
  const old = [...active, { id: "A1", at, action: "wait", until, note: "観測" }];
  assert.deepEqual(board(old, today).next, ["A1", "B1", "C1"]);
  assert.deepEqual(board(finish(old, "A1"), today).next, ["A3", "B1", "C1"]);
});

test("実行不能の工程だけを外し、同じ日でも制約解消時に戻す", () => {
  const active = step(step(ready, "A1", "start"), "A1", "save", { note: "残り10件" });
  assert.deepEqual(board(active, today).resume, ["A1"]);
  assert.equal(board(active, today).rows.find(r => r.id === "A1").note, "残り10件");
  for (const reason of blockReasons) {
    const events = step(active, "A1", "block", { reason });
    assert.deepEqual(board(events, today).blocked, ["A1"]);
    assert.deepEqual(board(events, today).next, ["A3", "B1", "C1"]);
    assert.deepEqual(board(step(events, "A1", "reopen"), today).next, ["A1", "B1", "C1"]);
  }
});

test("残る制約があっても統合を検査できるが、全件完了にはならない", () => {
  let events = step(step(ready, "A1", "start"), "A1", "block", { reason: "source" });
  for (let i = 0; i < 13; i++) events = finish(events, board(events, today).next[0]);
  assert.deepEqual(board(events, today).next, ["Z0"]);
  events = step(events, "Z0", "start");
  assert.throws(() => step(events, "Z0", "done", { commit }), /partial/);
  assert.throws(() => step(events, "Z0", "partial"), /コミット/);
  events = step(events, "Z0", "partial", { commit });
  assert.deepEqual(board(events, today).next, []);
  assert.equal(periodReport(events, "2026-12").closed.length, 14); // P0 + 13
  events = finish(step(events, "A1", "reopen"), "A1");
  assert.deepEqual(board(events, today).next, ["Z0"]);
  assert.throws(() => step(step(events, "Z0", "start"), "Z0", "partial", { commit }));
  assert.equal(periodReport(finish(events, "Z0"), "2026-12").closed.length, 16);
});

test("レビューの工程IDだけを最大2個読み、進行中は差し替えない", () => {
  const focus = focusFrom("重点\n growth-focus: A1\ngrowth-focus: X2 A5 A5 B3 C3\n");
  assert.deepEqual(focus, ["A5", "B3"]);
  assert.deepEqual(focusFrom("growth-focus: none"), []);
  const running = step(ready, "A5", "start", {}, focus);
  assert.deepEqual(board(running, today, focus).next, ["B3", "C1"]);
  assert.deepEqual(board(running, today).resume, ["A5"]);
});

test("14工程の検収後だけ統合可、変更があれば統合も再検収", () => {
  let events = ready;
  for (let n = 0; n < 14; n++) {
    const { next } = board(events, today);
    assert.ok(!next.includes("Z0"));
    events = finish(events, next[0]);
  }
  assert.deepEqual(board(events, today).next, ["Z0"]);
  events = finish(events, "Z0");
  assert.deepEqual(board(events, today).next, []);
  events = step(events, "A3", "reopen");
  assert.deepEqual(board(events, today).next, ["A3"]);
  assert.deepEqual(board(finish(events, "A3"), today).next, ["Z0"]);
});

test("作業はJSTの暦日、月次KPIは木曜の属する月で集計し未来の履歴を混ぜない", () => {
  assert.equal(weeksIn("2026-12").at(-1), "2026-W53");
  assert.throws(() => weeksIn("2025-W53"));
  assert.throws(() => weeksIn("2026-13"));
  const jan = step(finish(ready, "A1"), "A1", "reopen", { at: "2026-12-31T15:00:00.000Z" });
  assert.equal(periodReport(jan, "2026-12").closed.length, 2);
  assert.deepEqual(periodReport(jan, "2027-01").changes.map(e => e.id), ["A1"]);
  assert.equal(periodReport(jan, "2026-W51").changes.length, 0);
  assert.equal(periodReport(jan, "2026-W53").closed.length, 0);
});

test("両レビューの契約と実行手順がキューを参照する", () => {
  const read = path => readFileSync(new URL("../../../../../" + path, import.meta.url), "utf8");
  const { cadences } = JSON.parse(read(".claude/config/review-wiring.json"));
  for (const type of ["weekly", "monthly"]) {
    const cmd = "npm run growth:queue -- review";
    assert.ok(cadences[type].inputs.some(input => input.run === cmd));
    assert.ok(read(cadences[type].skill).includes(cmd + (type === "weekly" ? " YYYY-Www" : " YYYY-MM")));
    assert.match(read(cadences[type].skill), /growth-focus:/);
  }
});

test("Webの変更にキューやレビューの全検査を加えず、PRの分類は実際の定義に従う", () => {
  const ui = growthChecks(["apps/web/src/features/ranking/Panel.tsx"]);
  assert.deepEqual(ui.local, []);
  assert.ok(ui.prFlags.includes("web"));
  assert.ok(ui.prFlags.includes("tests"));
  assert.deepEqual(growthChecks(["docs/guide.md"]).local, ["npm run docs:fix", "npm run docs:check"]);
  assert.deepEqual(growthChecks([]), { count: 0, local: [], prFlags: [] });
});

test("実行台帳だけではレビュー全体を起動せず、複数の変更は検査ごとに1回にまとめる", () => {
  const ledger = ".claude/state/growth-queue/ledger.json";
  assert.deepEqual(growthChecks([ledger]).local, ["npm run check-datasets"]);
  assert.deepEqual(growthChecks(["packages/ops/src/management/growth-queue.mjs"]).local, ["npm run growth:test"]);
  const mixed = growthChecks([ledger, "data/metrics/example.ts", ".claude/config/review-wiring.json",
    ".claude/skills/management/weekly-review/SKILL.md", ".claude/scripts/management/growth-queue.mjs", ledger]);
  assert.equal(mixed.count, 5);
  assert.deepEqual(mixed.local, ["npm run docs:fix", "npm run docs:check", "npm run check-datasets",
    "npm run growth:test", "npm run review-cadence:test"]);
});
