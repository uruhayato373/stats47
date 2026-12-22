import assert from "node:assert/strict";
import test from "node:test";
import { attachments, attachmentUrl, maskAttachments, parseUpload, replaceAttachment, replaceOnce, replaceSampleImage, describePackContents } from "../lib/pack-attachment.mjs";

const embed = (name, hash) => `<a href="https://note.com/api/v2/attachments/download/${hash}"><strong>${name}</strong> 9 MB</a>`;
const figure = (name) => `<figure name="f1" id="f1" embedded-service="attachment" embedded-content-key="embold">${embed(name, "aa11")}</figure>`;
const upload = { type: "attachment", embedded_content_key: "embnew1", html_for_embed: embed("P-03-new.zip", "bb22") };

test("添付だけが新しいものになり、前後の本文と要素の id は変わらない", () => {
  const pay = `<h2 id="a">ダウンロード</h2>${figure("P-03-old.zip")}<p id="b">説明 $& は変えない</p>`;
  const next = replaceAttachment(pay, "P-03-old.zip", parseUpload(upload, "P-03-new.zip"));
  assert.equal(attachments(next).length, 1);
  assert.equal(attachmentUrl(next), "https://note.com/api/v2/attachments/download/bb22");
  assert.match(next, /^<h2 id="a">ダウンロード<\/h2><figure name="f1" id="f1" embedded-service="attachment" embedded-content-key="embnew1">/);
  assert.ok(next.endsWith('<p id="b">説明 $& は変えない</p>') && !next.includes("P-03-old.zip"));
});

test("別の商品の添付・2 つの添付では止まる", () => {
  const native = parseUpload(upload, "P-03-new.zip");
  assert.throws(() => replaceAttachment(figure("P-04-old.zip"), "P-03-old.zip", native), /台帳の/);
  assert.throws(() => replaceAttachment(figure("P-03-old.zip").repeat(2), "P-03-old.zip", native), /1 つでない/);
});

test("1 日の上限などの拒否と、想定外の応答では止まる", () => {
  assert.throws(() => parseUpload({ error: "1日にアップロードできるのは10回までです" }, "x.zip"), /拒否/);
  assert.throws(() => parseUpload({ ...upload, type: "note-slide" }, "P-03-new.zip"), /種類/);
  assert.throws(() => parseUpload(upload, "P-04-new.zip"), /ファイル名/);
});

test("見本の地図は src と高さだけが変わる", () => {
  const free = '<p>前</p><figure id="i"><img src="https://old/a.png" alt="地図" width="620" height="100"><figcaption></figcaption></figure>';
  assert.equal(replaceSampleImage(free, { url: "https://new/b.png", width: 1600, height: 1930 }),
    '<p>前</p><figure id="i"><img src="https://new/b.png" alt="地図" width="620" height="748"><figcaption></figcaption></figure>');
  assert.throws(() => replaceSampleImage(free + free, { url: "x", width: 1, height: 1 }), /1 つでない/);
});

test("許諾の文はちょうど 1 か所のときだけ直す", () => {
  assert.equal(replaceOnce("<li>個人</li>", "個人", "1 法人"), "<li>1 法人</li>");
  assert.throws(() => replaceOnce("個人 個人", "個人", "x"), /1 か所/);
  assert.throws(() => replaceOnce("なし", "個人", "x"), /1 か所/);
});

test("照合は添付の中の HTML の整形を無視し、添付の取り違えと本文の違いは見逃さない", () => {
  const sent = `<p>a</p>${figure("P-03-new.zip")}`;
  assert.equal(maskAttachments(sent), maskAttachments(sent.replace("<strong>", "<strong> ")));
  assert.notEqual(maskAttachments(sent), maskAttachments(sent.replace("embold", "embother")));
  assert.notEqual(maskAttachments(sent), maskAttachments(sent.replace("<p>a", "<p>b")));
});

test("ZIP の中身の説明は、指標名・行数を実物に合わせ、当たらない本文では止まる", () => {
  const free = "<p>出典台帳（SOURCES.csv）：1,000行。調査名</p>";
  const pay = "<p>assets/choropleth-map.png：見本に使った地図の画像です。</p>";
  const p = { id: "P-01", mapTitle: "総人口（男）（2025）", indicators: 1000 };
  const next = describePackContents({ free, pay }, p);
  assert.equal(next.free, "<p>出典台帳（SOURCES.csv）：1,001行（うち1行は地図の境界の出典）。調査名</p>");
  assert.equal(next.pay, "<p>assets/choropleth-map.png：「総人口（男）」（2025年）の県別地図のPNG画像です。</p>");
  assert.throws(() => describePackContents(next, p), /直す文/); // 二重に直さない
  assert.throws(() => describePackContents({ free, pay: "" }, p), /直す文/);
  assert.equal(describePackContents({ free, pay }, { ...p, id: "P-02" }).pay, pay); // 同じ指標の商品の文は変えない
});
