const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { DATA_INPUT_TASKS, expectedInputs, findDrift } = require("../turbo-data-inputs.cjs");

const ROOT = path.resolve(__dirname, "..", "..", "..", "..");

test("turbo.json の data inputs は 4 つの task すべてで正本と一致する", () => {
  const turbo = JSON.parse(fs.readFileSync(path.join(ROOT, "turbo.json"), "utf8"));
  assert.deepEqual(findDrift(turbo), []);
});

test("1 つの task だけ変えるとその task がずれとして出る (検査が一致を見ている)", () => {
  const turbo = { tasks: Object.fromEntries(DATA_INPUT_TASKS.map((t) => [t, { inputs: expectedInputs() }])) };
  assert.deepEqual(findDrift(turbo), []);
  turbo.tasks.lint.inputs = turbo.tasks.lint.inputs.slice(0, -1);
  assert.deepEqual(findDrift(turbo), ["lint"]);
});

test("正本の各 pattern は repo 内に実在する最上位の置き場を持つ", () => {
  for (const pattern of expectedInputs().slice(1)) {
    const top = pattern.replace("$TURBO_ROOT$/", "").split("/").slice(0, 2).join("/");
    assert.ok(fs.existsSync(path.join(ROOT, top)), `${pattern} の ${top} が無い`);
  }
});
