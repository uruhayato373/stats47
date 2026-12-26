import assert from "node:assert/strict";
import { test } from "node:test";
import { tasks } from "../growth-queue.mjs";
import { readSignals, signals, summarizeVerdicts } from "../growth-signals.mjs";

const full = {
  generatedAt: "2026-12-26T00:00:00Z",
  candidates: [{ type: "ctr-opportunity", status: "pending" }, { type: "ctr-opportunity", status: "dismissed" }, { type: "measurement-gap", status: "pending" }],
  stale: [{}, {}],
  summary: { mustFixPending: 4 },
  pairs: [{ kind: "blog どうし" }, { kind: "blog と ranking" }],
  broken: [],
  queue: [{ status: "candidate" }, { status: "published" }],
};

test("工程ごとの残り件数と記録日を出す", () => {
  const rows = readSignals(() => full);
  assert.deepEqual(rows.map(r => [r.id, r.count]), [["A1", 1], ["A2", 2], ["A4", 4], ["A5", 1], ["B1", 0], ["C3", 1]]);
  assert.ok(rows.every(r => r.at === "2026-12-26" && tasks[r.id]));
});

test("読めない・形が変わった・日付の無い入力を0件と報告しない", () => {
  for (const load of [() => { throw Error("無い"); }, () => ({ generatedAt: "2026-12-26" }), () => ({ ...full, generatedAt: undefined })]) {
    assert.deepEqual(readSignals(load).map(r => r.count), signals.map(() => null));
  }
});

test("効果判定は保留を件数だけ、動いた施策はIDまで出し、未取得と0件を分ける", () => {
  const v = (label, subjectId) => ({ label, subjectId });
  assert.deepEqual(summarizeVerdicts({ verdicts: [v("effect/pending", "X"), v("effect/none", "Y"), v("effect/pending", "Z")] }),
    [{ label: "effect/none", count: 1, ids: ["Y"] }, { label: "effect/pending", count: 2, ids: [] }]);
  assert.deepEqual(summarizeVerdicts({ verdicts: [] }), []);
  assert.equal(summarizeVerdicts(null), null);
});
