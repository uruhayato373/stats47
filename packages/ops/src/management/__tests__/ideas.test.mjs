import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ideas } from "../ideas.mjs";

const proposal = {
  id: "food-unit", channel: "note", title: "何個買った？", reader: "地域広報", harm: "A 説明",
  evidence: "円の表", counter: "露出差", free: "表選び", paid: "列を集める手間", deliverable: "単位の解説",
  check: "28日", gate: "実測済み", met: true, source: "data/reviews/analyses/2026-12-27-note-discovery.md",
};
function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), "stats47-ideas-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "data/reviews/analyses"), { recursive: true });
  writeFileSync(join(dir, proposal.source), "根拠");
  const file = join(dir, "data/reviews/ideas.json");
  writeFileSync(file, '{"schemaVersion":1,"ideas":[]}');
  const run = (args, input = null) => ideas(dir, args.split(" "), input);
  return { run, file };
}
const vote = (version, decision = "accept") => [{ id: proposal.id, version, decision, objection: "反証", reason: "判定理由" }];

for (const [a, b] of [["codex", "claude"], ["claude", "codex"]]) {
  test(a + "提案、" + b + "審査、どちらも担当できる", t => {
    const { run } = setup(t);
    run("propose " + a, [proposal]);
    assert.deepEqual(run("packet " + a), []);
    const [{ version }] = run("packet " + b);
    const key = " food-unit " + version;
    assert.throws(() => run("review " + a, vote(version)), /自己審査/);
    assert.deepEqual(run("handoff"), []);
    assert.throws(() => run("claim " + b + key), /未採用/);
    run("review " + b, vote(version));
    assert.equal(run("handoff")[0].proposal.title, proposal.title);
    run("claim " + b + key);
    assert.deepEqual(run("handoff"), []);
    assert.throws(() => run("claim " + a + key), /担当あり/);
    assert.throws(() => run("finish " + a + key, "成果"), /制作担当/);
    run("release " + b + key);
    run("claim " + a + key);
    run("finish " + a + key, "検収記録");
    assert.equal(run("list")[0].status, "done");
    assert.deepEqual(run("handoff"), []);
  });
}
test("条件未達、修正、見送りは渡さない。再提案時に旧版の承認は失効", t => {
  const { run } = setup(t);
  run("propose claude", [{ ...proposal, met: false }]);
  for (const [decision, state] of [["accept", "hold"], ["revise", "revise"], ["reject", "reject"]]) {
    const [{ version }] = run("packet codex");
    run("review codex", vote(version, decision));
    assert.equal(run("list")[0].status, state);
    assert.deepEqual(run("handoff"), []);
    run("revise claude food-unit " + version, { ...proposal, evidence: decision });
    assert.throws(() => run("review codex", vote(version)), /企画が違います/);
    assert.deepEqual(run("handoff"), []);
  }
});
test("重複、出典なし、審査の部分失敗を一括で拒み、手修正された採用案も止める", t => {
  const { run, file } = setup(t);
  assert.throws(() => run("propose codex", [proposal, { ...proposal, id: "other", title: "何個買った?" }]), /重複/);
  assert.throws(() => run("propose codex", [{ ...proposal, source: "data/reviews/analyses/2026-12-27-missing.md" }]), /分析記録/);
  assert.deepEqual(run("list"), []);
  run("propose codex", [proposal]);
  const [{ version }] = run("packet claude");
  assert.throws(() => run("review claude", [...vote(version), ...vote(version)]), /審査待ち/);
  assert.deepEqual(run("handoff"), []);
  run("review claude", vote(version));
  writeFileSync(file, readFileSync(file, "utf8").replace("地域広報", "別の読者"));
  assert.throws(() => run("handoff"), /企画が違います/);
});
