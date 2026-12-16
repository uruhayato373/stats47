/** Slack 通知の契約: 二重に送らない・機密らしい題名を出さない・未設定や失敗で止まらない。実際の送信はしない */
import assert from "node:assert/strict";
import test from "node:test";

import { buildNotifications, isSensitive } from "../backlog-notify.mjs";

const card = (id, title = `作業 ${id}`) => ({ id, title, due: null });
const status = ({ decisions = [], critical = [] } = {}) => ({
  limits: { wip: 3 },
  now: {
    decisions: { shown: decisions, total: decisions.length + 4 }, critical, wip: [], overdue: [], aged: [], ownerActions: [],
  },
  flow: {
    weeks: [{ week: "2026-W50", filed: 3 }, { week: "2026-W51", filed: 1 }],
    outcomes: [
      { week: "2026-W50", delivered: 5, cleanup: 2, merged: 1, dropped: 0, other: 1 },
      { week: "2026-W51", delivered: 0, cleanup: 0, merged: 0, dropped: 0, other: 0 },
    ],
  },
  kpis: [{ key: "a", label: "達成した指標", ok: true, goal: "1" }, { key: "b", label: "未達の指標", ok: false, goal: "2" }, { key: "c", label: "未測定の指標", ok: null, goal: "3" }],
});
const build = (input, sent = []) => buildNotifications(status(input), { formatKpiValue: () => "9", week: "2026-W50" }, sent);

test("送ったキーを渡すと、同じ内容は 2 回出ない。新しい障害と新しい依頼だけが出る", () => {
  const first = build({ decisions: [card("D-01")], critical: [card("BUG-01")] });
  assert.deepEqual(first.map((n) => n.kind), ["decisions", "incidents", "weekly"]);
  const sent = first.flatMap((n) => n.keys);
  assert.deepEqual(build({ decisions: [card("D-01")], critical: [card("BUG-01")] }, sent), []);

  const next = build({ decisions: [card("D-01"), card("D-02")], critical: [card("BUG-01"), card("BUG-02")] }, sent);
  assert.deepEqual(next.map((n) => [n.kind, n.keys]), [["decisions", ["decisions:D-02"]], ["incidents", ["incidents:BUG-02"]]]);
  assert.doesNotMatch(next[1].text, /BUG-01/);
});

test("金額・連絡先・鍵・URL・直っていない弱点を含む題名は出さず、ID だけにする", () => {
  for (const title of ["月の収益は 12,300円", "価格 ¥1,980 の商品", "a@example.com へ連絡", "xoxb-1 を替える", "https://x.example/?sig=1", "式インジェクション 11 件", "key abcdefghij0123456789abcdefghij012345"]) {
    assert.equal(isSensitive(title), true, title);
    const [n] = build({ critical: [card("BUG-01", title)] });
    assert.ok(!n.text.includes(title) && n.text.includes("BUG-01"), title);
  }
  assert.equal(isSensitive("市区町村の保育のテーマで主題に合う指標だけを並べる (2026-12-19)"), false);
});

test("題名に書かれた呼び出しの記法は無効にする", () => {
  const [n] = build({ critical: [card("BUG-01", "<!channel> 直す")] });
  assert.match(n.text, /&lt;!channel&gt;/);
});

test("週次の報告は終わった週を出し、実装完了と整理を分け、未達の指標だけを並べる", () => {
  const { text } = build().find((n) => n.kind === "weekly");
  assert.match(text, /2026-W50/);
  assert.match(text, /起票 3・実装完了 5・整理 3・統合 1・見送り 0/);
  assert.match(text, /未達の指標 9/);
  assert.doesNotMatch(text, /達成した指標|未測定の指標/);
});

test("12件は10件と2件に分け、成功した明細だけを除いて再試行する", () => {
  for (const kind of ["critical", "decisions"]) {
    const input = { [kind]: Array.from({ length: 12 }, (_, i) => card("D-" + i)) };
    const parts = build(input).filter((n) => n.kind !== "weekly");
    assert.deepEqual(parts.map((n) => n.keys.length), [10, 2]);
    for (const n of parts) for (const key of n.keys) assert.ok(n.text.includes(key.split(":")[1]));
    const retry = build(input, parts[0].keys);
    assert.deepEqual(retry[0].keys, parts[1].keys);
    assert.doesNotMatch(retry[0].text, /D-0\b/);
  }
});
test("同じ ID で起票日が変わった再発を通知する", () => {
  const issue = { ...card("BUG-2"), filed: "2026-12-01" };
  const sent = build({ critical: [issue] }).flatMap((n) => n.keys);
  assert.equal(build({ critical: [issue] }, sent).length, 0);
  assert.equal(build({ critical: [{ ...issue, filed: "2026-12-15" }] }, sent).length, 1);
});

test("判断の依頼に出した作業は障害で二重に送らず、どちらにも原票の場所を付ける", () => {
  const both = card("BUG-01");
  const sent = build({ decisions: [both], critical: [both, card("BUG-02")] }).filter((n) => n.kind !== "weekly");
  assert.deepEqual(sent.map((n) => [n.kind, n.keys]), [["decisions", ["decisions:BUG-01"]], ["incidents", ["incidents:BUG-02"]]]);
  for (const n of sent) assert.match(n.text, /\.claude\/todo\/backlog\.md/);
});
