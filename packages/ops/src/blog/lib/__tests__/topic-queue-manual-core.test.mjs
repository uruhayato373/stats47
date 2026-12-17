import { strict as assert } from "node:assert";
import { test } from "node:test";

import { addManualEntry, buildManualEntry, manualPendingToKeep } from "../topic-queue-manual-core.mjs";

const input = { topicKey: "manual-x", title: "題案", archetype: "A", reason: "読者から要望", metricKeys: ["total-population"] };

test("手で足す行は source manual の pending で、理由と題案と型を必須にする", () => {
  const e = buildManualEntry(input);
  assert.equal(e.source, "manual");
  assert.equal(e.status, "pending");
  assert.equal(e.evidence.manualReason, "読者から要望");
  for (const k of ["title", "archetype", "reason"]) assert.throws(() => buildManualEntry({ ...input, [k]: " " }));
  assert.throws(() => buildManualEntry({ ...input, topicKey: "Bad Key" }));
});

test("同じ topicKey は二重に足さない", () => {
  const e = buildManualEntry(input);
  assert.equal(addManualEntry([e], e), null);
  assert.equal(addManualEntry([], e).length, 1);
});

test("作り直しでは手の pending だけ保持し、自動の候補に現れた分と自動の pending・done は含めない", () => {
  const manual = buildManualEntry(input);
  const prev = [
    manual,
    { ...buildManualEntry({ ...input, topicKey: "manual-dup" }) },
    { topicKey: "auto-1", source: "gsc-gap", status: "pending" },
    { ...buildManualEntry({ ...input, topicKey: "manual-done" }), status: "done" },
  ];
  const kept = manualPendingToKeep(prev, new Set(["manual-dup"]));
  assert.deepEqual(kept.map((e) => e.topicKey), ["manual-x"]);
});
