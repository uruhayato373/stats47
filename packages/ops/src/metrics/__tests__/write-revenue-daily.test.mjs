// 収益の明細へ取得 1 回分を書く処理の約束を固定する。週次の取得と過去分の取得が同じ処理で書くので、
// 月をまたぐ取得・取り直し・形の崩れた取得のどれでも、明細が欠けたり半端に書かれたりしないことを確かめる。
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { datasetDir } from "../../../../../config/datasets.mjs";
import { writeDailyBatch } from "../write-revenue-daily.mjs";

const observedAt = "2026-12-02T00:00:00Z";
const row = (date, amountYen, productId = "n0123456789ab") => ({ date, channel: "note", productId, kind: "sales", quantity: 1, amountYen, finality: "final", observedAt });

function withRoot(fn) {
  const root = mkdtempSync(join(tmpdir(), "revenue-daily-"));
  try { fn(root, (month) => join(root, datasetDir("revenue.daily"), `note-${month}.json`)); } finally { rmSync(root, { recursive: true, force: true }); }
}

test("月をまたぐ取得は月ごとのファイルに分け、行の無い日も取得範囲として残す", () => {
  withRoot((root, file) => {
    const result = writeDailyBatch({ channel: "note", start: "2026-10-25", end: "2026-11-05", rows: [row("2026-10-30", 300)], observedAt }, { root });
    assert.deepEqual(result, { months: ["2026-10", "2026-11"], rows: 1 });
    const oct = JSON.parse(readFileSync(file("2026-10"), "utf8"));
    const nov = JSON.parse(readFileSync(file("2026-11"), "utf8"));
    assert.deepEqual(oct.coverage.map((c) => [c.start, c.end]), [["2026-10-25", "2026-10-31"]]);
    assert.deepEqual(nov.coverage.map((c) => [c.start, c.end]), [["2026-11-01", "2026-11-05"]]);
    assert.equal(oct.rows.length, 1);
    assert.equal(nov.rows.length, 0, "11 月は取得したが売上が無い (0 円として読める)");
  });
});

test("取り直した範囲の行は入れ替え、範囲の外の行と取得範囲は残す", () => {
  withRoot((root, file) => {
    writeDailyBatch({ channel: "note", start: "2026-11-01", end: "2026-11-10", rows: [row("2026-11-02", 300), row("2026-11-08", 500)], observedAt }, { root });
    writeDailyBatch({ channel: "note", start: "2026-11-05", end: "2026-11-15", rows: [row("2026-11-12", 200)], observedAt: "2026-12-03T00:00:00Z" }, { root });
    const doc = JSON.parse(readFileSync(file("2026-11"), "utf8"));
    assert.deepEqual(doc.rows.map((r) => [r.date, r.amountYen]), [["2026-11-02", 300], ["2026-11-12", 200]], "11-08 は取り直しで消えた");
    assert.deepEqual(doc.coverage.map((c) => [c.start, c.end]), [["2026-11-01", "2026-11-15"]]);
  });
});

test("形が Schema に合わない取得は、どの月も書かずに止める", () => {
  withRoot((root, file) => {
    const bad = { ...row("2026-11-03", 300), finality: "maybe" };
    assert.throws(() => writeDailyBatch({ channel: "note", start: "2026-10-30", end: "2026-11-05", rows: [row("2026-10-31", 100), bad], observedAt }, { root }));
    assert.equal(existsSync(file("2026-10")), false, "形の正しい 10 月も書かない");
    assert.equal(existsSync(file("2026-11")), false);
  });
});
