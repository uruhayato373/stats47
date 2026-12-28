import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const publisher = readFileSync(new URL("../../../../../.github/workflows/publish-ai-content.yml", import.meta.url), "utf8");

test("publisherは明示対象のskipとoutbox cleanup push失敗を成功扱いしない", () => {
  assert.match(publisher, /Enforce explicit publish result/);
  assert.match(publisher, /明示対象の公開が未完了/);
  assert.match(publisher, /outbox cleanup push failed/);
});

test("公開のあとに是正キューを R2 から作り直して書き戻す (管理画面の是正待ちが古いまま残らない)", () => {
  // 2026-12-08: 毎朝の生成を止めたあと是正キューの書き手がいなくなり、約 400 件を公開しても前日のまま残った
  const step = publisher.split("- name: 🔁 Rebuild remediation queue from R2")[1]?.split("- name:")[0] ?? "";
  assert.match(step, /env\.PUBLISHED != ''/);
  assert.match(step, /build-ai-content-queue\.mjs --scope all/);
  assert.match(step, /remediation-queue\.json/);
  assert.match(step, /git push origin HEAD:develop/);
  assert.match(step, /\[skip ci\]/);
});
