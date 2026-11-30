import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { fetchPlacementMap } from "../fetch-placement-map.mjs";
import { assessPlacementMap, PLACEMENT_MAP_FETCHED_PATH, PLACEMENT_MAP_PAGES_DETAIL_PATH } from "../lib/placement-map-core.mjs";

const NOW = new Date("2026-11-30T00:00:00.000Z");
const map = (generatedAt, extra = {}) => JSON.stringify({ generatedAt, ...extra });

test("1MB 以下で生成から 8 日以内の配置マップだけを使える", () => {
  assert.equal(assessPlacementMap(map("2026-11-29T19:40:45.000Z"), NOW).ok, true);
  assert.equal(assessPlacementMap(map("2026-11-22T00:00:00.000Z"), NOW).ok, true);
  assert.match(assessPlacementMap(map("2026-11-13T13:28:25.625Z"), NOW).errors.join(), /8 日より古い/);
  assert.match(assessPlacementMap(map("2026-11-29T00:00:00.000Z", { pad: "x".repeat(1_048_576) }), NOW).errors.join(), /上限/);
  assert.equal(assessPlacementMap("{}", NOW).ok, false);
  assert.equal(assessPlacementMap("broken", NOW).ok, false);
});

// gh を呼ばずに、artifact の中身 (リポジトリ root からの相対パス) を --dir へ置く偽物
function fakeGh(files, runs = [{ databaseId: 1, createdAt: "2026-11-29T19:38:52Z" }]) {
  return (args) => {
    if (args[1] === "list") return JSON.stringify(runs);
    const dir = args[args.indexOf("--dir") + 1];
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    return "";
  };
}

function withRoot(body) {
  const root = mkdtempSync(join(tmpdir(), "placement-map-fetch-"));
  try {
    body(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("最新の成功 run の要約と明細を .local へ置く", () => {
  withRoot((root) => {
    const text = map("2026-11-29T19:40:45.000Z");
    const result = fetchPlacementMap({ root, now: NOW, run: fakeGh({ "data/affiliate/placement-map-latest.json": text, [PLACEMENT_MAP_PAGES_DETAIL_PATH]: "{}" }) });
    assert.equal(result.runId, 1);
    assert.equal(readFileSync(join(root, PLACEMENT_MAP_FETCHED_PATH), "utf8"), text);
    assert.equal(existsSync(join(root, PLACEMENT_MAP_PAGES_DETAIL_PATH)), true);
  });
});

test("生成に失敗した run・古い配置マップ・run なしは何も置かずに止める", () => {
  withRoot((root) => {
    assert.throws(() => fetchPlacementMap({ root, now: NOW, run: fakeGh({ "data/affiliate/inventory-latest.json": "{}" }) }), /artifact に配置マップが無い/);
    assert.throws(() => fetchPlacementMap({ root, now: NOW, run: fakeGh({ "data/affiliate/placement-map-latest.json": map("2026-11-01T00:00:00.000Z") }) }), /8 日より古い/);
    assert.throws(() => fetchPlacementMap({ root, now: NOW, run: fakeGh({}, []) }), /成功した run が無い/);
    assert.equal(existsSync(join(root, PLACEMENT_MAP_FETCHED_PATH)), false);
  });
});
