import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildNoteRollout, loadNoteRolloutInputs } from "../lib/note-rollout.mjs";

const data = loadNoteRolloutInputs(fileURLToPath(new URL("../../../../../", import.meta.url)));
const fixture = () => structuredClone(data);
const id = "P-04";
const idea = (input) => buildNoteRollout(input).ideas.find((c) => c.productId === id);

test("販売版と同じCSVをたどれる見本にだけ誘導し、停止した市区町村試験を再開しない", () => {
  const r = buildNoteRollout(data);
  assert.deepEqual(r.failures, []);
  assert.equal(r.ideas.length, data.plan.campaigns.length);
  assert.ok(r.excluded.some((text) => text.includes("EXP-007")));
  assert.equal(r.lessons.length, data.plan.series.length + data.plan.specials.length);
  assert.equal(new Set(r.ideas.map((c) => c.headline)).size, r.ideas.length);
  for (const c of r.ideas) {
    if (c.draft) assert.deepEqual(c.draft.match(/https:\/\/\S+/g), [c.sample]);
  }
  for (const d of r.discover) assert.ok(!r.ideas.some((c) => c.sourceKey === d.key));
});

test("改訂でCSVが変わった、または別商品の見本を結んだら案内しない", () => {
  for (const change of [
    (x) => { x.rebuilt.packs.find((p) => p.id === id).unchanged = []; },
    (x) => { x.replacement.replaced.find((p) => p.productId === id).archiveSha256 = "invalid"; },
    (x) => { x.plan.campaigns.find((p) => p.productId === id).exampleId = "population-map"; },
  ]) {
    const x = fixture();
    change(x);
    assert.ok(buildNoteRollout(x).failures.some((s) => s.includes(id)));
    assert.equal(idea(x).draft, null);
    assert.equal(idea(x).sample, null);
  }
});

test("最新の計測がなくても作業でき、0閲覧と未計測を分ける。別口座は拒否", () => {
  const x = fixture();
  x.dashboard = null;
  assert.equal(idea(x).views, null);
  assert.equal(idea(x).salesYen, null);
  const a = x.articles.find((a) => a.key === idea(x).sourceKey);
  const row = { catalogKey: a.key, url: a.noteUrl, noteId: a.noteUrl.split("/").pop(), publicationStatus: "published", pageViews: 0 };
  x.dashboard = { account: "stats47", articles: [row] };
  assert.equal(idea(x).views, 0);
  row.noteId = "other";
  assert.equal(idea(x).views, null);
  x.dashboard.account = "other";
  assert.throws(() => buildNoteRollout(x), /別アカウント/);
});

test("同じキーの下書きを再開。公開記録が揃えば次へ進み、28日後を表示", () => {
  const x = fixture();
  const key = idea(x).key;
  x.articles = x.articles.filter((a) => a.key !== key);
  const a = { key, title: "テスト専用の新記事", vertical: "stats47-note", status: "draft", isPaid: false, body: { store: "r2-public", manifest: { sha256: "abc" } } };
  x.articles.push(a);
  assert.equal(idea(x).free.state, "下書き");
  assert.equal(idea(x).draft, null);
  a.status = "published";
  assert.equal(idea(x).free.state, "要確認");
  Object.assign(a, { noteUrl: "https://note.com/stats47/n/n123456789abc", publishedAt: "2026-12-25" });
  assert.match(idea(x).free.action, /2027-01-22/);
  assert.notEqual(buildNoteRollout(x).nextFree, key);
  assert.equal(idea(x).draft, null);
});

test("会員限定本文、連載順、プランとZIPを別々に確認。別枠は連載待ちにしない", () => {
  const x = fixture();
  x.plan.planPublishedOn = x.plan.windowsCheckedOn = null;
  x.articles = x.articles.filter((a) => !x.plan.series.some((l) => a.key === l.key));
  const r = buildNoteRollout(x);
  assert.equal(r.lessons[0].gates.length, 1);
  assert.equal(r.lessons[2].gates.length, 3);
  x.plan.planPublishedOn = "2026-12-26";
  assert.equal(buildNoteRollout(x).lessons.at(-1).gates.length, 0);
  x.plan.windowsCheckedOn = "2026-12-27";
  assert.deepEqual(buildNoteRollout(x).lessons[2].gates, ["先に第1回を公開"]);
  x.articles.push({ key: x.plan.series[0].key, title: "会員向け", status: "draft", vertical: "membership", isPaid: true, body: { store: "r2-public" } });
  assert.match(buildNoteRollout(x).lessons[0].action, /公開範囲/);
});

test("重複、販売停止、対象外の会員記事への誤った接続を検知", () => {
  const x = fixture();
  x.strategy.lines.find((l) => l.id === "data-pack-theme").stance = "stop";
  assert.equal(idea(x).draft, null);
  x.plan.campaigns[0].sourceKey = x.plan.series[0].key;
  assert.ok(buildNoteRollout(x).failures.length > 0);
  x.plan.campaigns.push(x.plan.campaigns[0]);
  assert.throws(() => buildNoteRollout(x), /重複/);
});

test("購入案内の点検候補を、関連記事の人気で代用しない", () => {
  const x = fixture();
  x.measurementInputs = { week: null, navCsv: null, referralsCsv: null, noteDaily: [], salesLedger: null };
  // 実物の台帳は公開が進むと次の候補が無くなるので、1 本を下書きに戻して確かめる
  Object.assign(x.articles.find((a) => a.key === "h-practice-p-04"), { status: "draft", noteUrl: null, publishedAt: null });
  const r = buildNoteRollout(x);
  assert.deepEqual(r.productChecks, []);
  assert.ok(r.ideas.every((c) => c.clicks === null && c.units === null));
  assert.equal(r.nextFree, idea(x).key);
});

test("同題の既存記事がある場合は新規原稿を生成しない", () => {
  const x = fixture();
  const c = idea(x);
  x.articles.push({ key: "already-drafted", title: c.headline, status: "draft" });
  assert.equal(idea(x).draft, null);
  assert.equal(idea(x).free.state, "要確認");
});
