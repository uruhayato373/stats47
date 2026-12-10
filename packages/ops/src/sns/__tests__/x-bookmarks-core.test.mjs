import { test } from "node:test";
import assert from "node:assert/strict";
import { statusIdFromHref, takeUntilKnown, normalizeImageUrls, externalLinks, isoWeek } from "../x-bookmarks-core.mjs";

test("status URL から投稿者と ID を取り、写真や分析のページは取らない", () => {
  assert.deepEqual(statusIdFromHref("/wata909/status/123"), { author: "wata909", id: "123" });
  assert.equal(statusIdFromHref("/wata909/status/123/photo/1"), null);
  assert.equal(statusIdFromHref("/wata909"), null);
});

test("差分の取得は台帳にある ID に届いた所で止まる (毎週同じ分を取り直さない)", () => {
  const seen = [{ id: "5" }, { id: "4" }, { id: "4" }, { id: "3" }, { id: "2" }];
  const r = takeUntilKnown(seen, new Set(["3"]));
  assert.deepEqual(r.fresh.map((x) => x.id), ["5", "4"]);
  assert.equal(r.reachedKnown, true);
});

test("全件を遡るときは止まらず、台帳に無い分だけを返す (初回の取り込み)", () => {
  const r = takeUntilKnown([{ id: "5" }, { id: "3" }, { id: "1" }], new Set(["3"]), { all: true });
  assert.deepEqual(r.fresh.map((x) => x.id), ["5", "1"]);
  assert.equal(r.reachedKnown, false);
});

test("画像は原寸の URL にそろえ、大きさ違いの重複とアイコンを除く", () => {
  const r = normalizeImageUrls([
    "https://pbs.twimg.com/media/ABC?format=jpg&name=small",
    "https://pbs.twimg.com/media/ABC?format=jpg&name=900x900",
    "https://pbs.twimg.com/profile_images/1/a.jpg",
  ]);
  assert.deepEqual(r, ["https://pbs.twimg.com/media/ABC?format=jpg&name=orig"]);
});

test("外部リンクは X 自身のページを外し、t.co の短縮リンクは残す", () => {
  const r = externalLinks(["/hashtag/GIS", "https://x.com/a/status/1", "https://t.co/xyz", "https://t.co/xyz", "mailto:a@b"]);
  assert.deepEqual(r, ["https://t.co/xyz"]);
});

test("台帳の週は ISO 週で、週次レビューのファイル名と同じ形", () => {
  assert.equal(isoWeek(new Date("2026-12-10T00:00:00Z")), "2026-W50");
  assert.equal(isoWeek(new Date("2027-01-01T00:00:00Z")), "2026-W53");
});

test("台帳への追記は判定済みの行を上書きせず、新しい分を未判定で先頭に足す", async () => {
  const { mergeCollected } = await import("../x-bookmarks-core.mjs");
  const ledger = { bookmarks: [{ id: "1", verdict: "adopt", summary: "判定済み" }] };
  const out = mergeCollected(ledger, [
    { id: "2", author: "a", url: "https://x.com/a/status/2", linkedUrls: [], driveFolder: "Xブックマーク/2026-12-10/2" },
    { id: "1", author: "b", url: "https://x.com/b/status/1", linkedUrls: [], driveFolder: "x" },
  ], "2026-W50");
  assert.deepEqual(out.bookmarks.map((b) => [b.id, b.verdict]), [["2", "untriaged"], ["1", "adopt"]]);
  assert.equal(out.bookmarks[1].summary, "判定済み");
});
