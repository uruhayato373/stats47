import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { aggregateImpressions, formatWaves, groupMissingPrefectures, isoWeekEnd, summarizeWaves } from "../municipality-prefecture-waves.mjs";

/**
 * 守る意図 (2026-12-08 MUNI-PREF-RANKING-WAVES-01): 県内ページを約 100 指標ずつ出し、4 週ごとに伸びを確かめてから次へ進む。
 *   - 解説が揃うまで予定の段階を「出す準備ができた」にしない
 *   - 28 日の窓に出す前の日が混ざる週では判定しない (出した直後の 0 を「伸びない」と読まない)
 *   - 全国版の平均を下回ったら次の段階を案に出さない
 */
const page = (path, impressions) => ({ page: `https://stats47.jp/municipalities/ranking/${path}`, impressions: String(impressions) });

describe("isoWeekEnd", () => {
  it("ISO 週の日曜を返す", () => {
    assert.equal(isoWeekEnd("2026-W48"), "2026-11-29");
    assert.equal(isoWeekEnd("2026-W01"), "2026-01-04");
  });
});

describe("aggregateImpressions", () => {
  it("県内ページは指標ごとに足し、全国版は表示のあったページだけで平均する", () => {
    const { prefByKey, nationalPerPage } = aggregateImpressions([
      page("a/28000", 10),
      page("a/13000", 5),
      page("a", 30),
      page("b/", 0),
      page("c", 10),
    ]);
    assert.equal(prefByKey.get("a"), 15);
    assert.equal(nationalPerPage, 20);
  });
});

describe("summarizeWaves", () => {
  const rows = [page("a", 40), page("x/28000", 47 * 50), page("y/28000", 47 * 10)];
  const ledger = (waves) => ({ waves, queue: ["q1", "q2"] });

  it("解説が 1 つでも欠けていれば予定の段階は解説待ちで、21 日を過ぎたら遅れ", () => {
    const wave = { id: "w1", status: "planned", decidedAt: "2026-12-08", commentaryKeys: ["a", "b"], keys: ["a", "b"] };
    const fresh = summarizeWaves(ledger([wave]), { today: "2026-12-10", week: "2026-W48", rows, commentaryDone: new Set(["a"]) });
    assert.equal(fresh.waves[0].state, "writing-commentary");
    assert.deepEqual(fresh.waves[0].commentary.missing, ["b"]);
    const late = summarizeWaves(ledger([wave]), { today: "2027-01-05", week: "2026-W48", rows, commentaryDone: new Set(["a"]) });
    assert.equal(late.waves[0].state, "commentary-overdue");
    const ready = summarizeWaves(ledger([wave]), { today: "2026-12-10", week: "2026-W48", rows, commentaryDone: new Set(["a", "b"]) });
    assert.equal(ready.waves[0].state, "ready");
  });

  it("28 日の窓に出す前の日が入る週は待ち、窓が丸ごと出した後なら全国版の平均と比べる", () => {
    const released = (keys) => ({ id: "w", status: "released", decidedAt: "2026-10-01", releasedAt: "2026-11-02", keys });
    // W48 の窓は 11-02〜11-29 で、出した日 11-02 から丸ごと入る
    const waiting = summarizeWaves(ledger([released(["x"])]), { today: "2026-12-01", week: "2026-W47", rows, commentaryDone: new Set() });
    assert.equal(waiting.waves[0].state, "waiting");
    const up = summarizeWaves(ledger([released(["x"])]), { today: "2026-12-01", week: "2026-W48", rows, commentaryDone: new Set() });
    assert.equal(up.waves[0].state, "expand");
    assert.equal(up.waves[0].perPage, 50);
    assert.deepEqual(up.nextWave, ["q1", "q2"]);
    const down = summarizeWaves(ledger([released(["y"])]), { today: "2026-12-01", week: "2026-W48", rows, commentaryDone: new Set() });
    assert.equal(down.waves[0].state, "stop");
    assert.deepEqual(down.nextWave, []);
    assert.match(formatWaves(down), /⚠/);
  });

  it("予定の段階が残っている間は次の段階を案に出さない", () => {
    const summary = summarizeWaves(
      ledger([
        { id: "w0", status: "released", decidedAt: "2026-10-01", releasedAt: "2026-11-02", keys: ["x"] },
        { id: "w1", status: "planned", decidedAt: "2026-12-08", commentaryKeys: [], keys: ["b"] },
      ]),
      { today: "2026-12-10", week: "2026-W48", rows, commentaryDone: new Set() }
    );
    assert.equal(summary.waves[0].state, "expand");
    assert.deepEqual(summary.nextWave, []);
  });
});

describe("groupMissingPrefectures", () => {
  const rows = (prefectureCode, count) => Array.from({ length: count }, () => ({ prefectureCode }));
  const options = { prefCodes: ["01000", "02000", "47000"], min: 10 };

  it("下限ちょうどの県は残し、1 つ足りない県と値の無い県だけを外す", () => {
    const values = new Map([["a", [...rows("01000", 10), ...rows("02000", 9)]]]);
    assert.deepEqual(groupMissingPrefectures(values, options), [{ prefectures: ["02", "47"], keys: ["a"] }]);
  });

  it("全県そろう指標は載せず、外す県が同じ指標は 1 組にまとめる", () => {
    const full = [...rows("01000", 10), ...rows("02000", 10), ...rows("47000", 10)];
    const noOkinawa = [...rows("01000", 10), ...rows("02000", 10)];
    const values = new Map([["c", noOkinawa], ["b", full], ["a", noOkinawa]]);
    assert.deepEqual(groupMissingPrefectures(values, options), [{ prefectures: ["47"], keys: ["a", "c"] }]);
  });

  it("ページ数は外した県の分だけ減る (無いページを分母に入れて表示を低く見せない)", () => {
    const summary = summarizeWaves(
      { waves: [{ id: "w", status: "released", decidedAt: "2026-12-24", keys: ["a", "b"] }], queue: [], missingPrefectures: [{ prefectures: ["01", "47"], keys: ["a"] }] },
      { today: "2026-12-24", week: null, rows: [], commentaryDone: new Set() }
    );
    assert.equal(summary.waves[0].pages, 45 + 47);
  });
});
