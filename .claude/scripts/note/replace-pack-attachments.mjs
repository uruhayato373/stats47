#!/usr/bin/env node
/**
 * 販売中のデータ集の添付 ZIP を、本文を貼り直さずに差し替える。書き込みは --commit のときだけ。
 *   store  : 候補 ZIP を非公開 R2 (note/product-archives/) へ保存し、読み戻して SHA を照合する
 *   update : 公開中の記事の添付・見本の地図・許諾の文だけを替え、公開後に添付をダウンロードして SHA を照合する
 *            ZIP の中身を説明する文 (describePackContents) も同時に直す
 *   text   : 添付を替え終えた記事で、ZIP の中身を説明する文だけを直す (アップロードはしない)
 *   verify : 公開中の記事が候補 ZIP になっているかを読むだけで確かめる
 *   record : verify と同じ確認に通った商品だけ、納品の台帳 (products.note-pack-deliveries) を新しい版へ進める
 * 使い方: node .claude/scripts/note/replace-pack-attachments.mjs <store|update|text|verify|record> --report <作り直しの記録.json> --packs P-03,P-06 [--office-verified <record: Office の実機確認日>] [--commit] [--root <本体の checkout>]
 * note の添付は 1 日 10 回まで。アップロードの応答は一時領域に控え、やり直しで枠を使わない。1 本でも失敗したら止まる。
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import dotenv from "dotenv";
import JSZip from "jszip";
import { datasetPath } from "../../../config/datasets.mjs";
import { assertDatasetShape } from "../../../packages/ops/src/datasets/dataset-shape.mjs";
import { attachments, attachmentUrl, describePackContents, maskAttachments, parseUpload, replaceAttachment, replaceOnce, replaceSampleImage } from "../../../packages/ops/src/note/lib/pack-attachment.mjs";

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const { values: opt, positionals: [mode] } = parseArgs({ allowPositionals: true, options: {
  report: { type: "string" }, packs: { type: "string" }, commit: { type: "boolean", default: false }, root: { type: "string", default: HERE },
  "office-verified": { type: "string" },
} });
if (!["store", "update", "text", "verify", "record"].includes(mode) || !opt.report || !opt.packs || (mode === "record" && !/^\d{4}-\d{2}-\d{2}$/.test(opt["office-verified"] ?? ""))) throw new Error("使い方はファイル先頭のコメントを参照");
// 認証 (.env.local) と note のプロファイル (.local) は本体の checkout にだけある。作業用 worktree からは --root で指す。
const fromRoot = (file) => import(pathToFileURL(path.join(opt.root, file)).href);
const readJson = (file) => JSON.parse(fs.readFileSync(path.resolve(HERE, file), "utf8"));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const STATE = path.join(os.tmpdir(), "stats47-pack-attachments");
fs.mkdirSync(STATE, { recursive: true });

const report = readJson(opt.report);
const deliveries = readJson(datasetPath("products.note-pack-deliveries")).packs;
const articles = readJson(datasetPath("note.articles")).articles;
const products = readJson(datasetPath("products.ledger")).products ?? readJson(datasetPath("products.ledger")).items;
const version = report.version;
const LICENSE = "購入した 1 法人内での業務利用可";
/** 許諾の表記を「1 法人」へそろえる 2 商品 (2026-12-22 オーナー承認)。 */
const LICENSE_FIXES = {
  "P-06": { name: "教育機関ライセンス", scope: "授業・配布範囲を教育機関内に限定" },
  "P-07": { name: "個人ライセンス", scope: "購入者本人のみ利用可" },
};

function target(id) {
  const pack = report.packs.find((p) => p.id === id);
  if (!pack) throw new Error(`${id}: 作り直しの記録に無い`);
  const file = path.join(opt.root, ".local/data-packs/_candidates", version, id, path.basename(pack.zip));
  const bytes = fs.readFileSync(file);
  if (sha256(bytes) !== pack.sha256 || bytes.length !== pack.bytes) throw new Error(`${id}: 候補 ZIP が記録と違う`);
  return { id, mapTitle: pack.primary, indicators: deliveries[id]._delivery.indicatorCount, file, bytes, sha: pack.sha256, fileName: `${id}-${version}.zip`, key: `note/product-archives/${id}/${version}/${pack.sha256}.zip` };
}
const packs = opt.packs.split(",").map(target);

async function store() {
  dotenv.config({ path: path.join(opt.root, ".env.local"), quiet: true });
  const { createR2Store } = await fromRoot("packages/ops/src/note/cover-storage.mjs");
  const r2 = createR2Store({ bucket: "stats47-private" });
  const queue = [...packs];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      const exists = await r2.get(p.key);
      if (!exists && !opt.commit) { console.log(`${p.id}: 未保存 (dry-run) ${p.key}`); continue; }
      if (!exists) await r2.put(p.key, p.bytes);
      const back = exists ?? await r2.get(p.key);
      if (!back || sha256(back) !== p.sha) throw new Error(`${p.id}: R2 の読み戻しが一致しない`);
      console.log(`${p.id}: ${exists ? "保存済み" : "保存した"}・SHA 一致`);
    }
  }));
}

/** 記事の見本の地図 (rebuild-sold-pack-maps.ts --sample が描く)。無い商品は記事の画像に触らない。 */
function samplePng(p) {
  const file = path.join(path.dirname(p.file), "sample-map.png");
  return fs.existsSync(file) ? file : null;
}

/** 一度済ませたアップロードの応答は控えから使う (添付は 1 日 10 回まで)。 */
async function once(name, run) {
  const file = path.join(STATE, `${name}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  const value = await run();
  fs.writeFileSync(file, JSON.stringify(value));
  return value;
}

/** 納品版の中身の一覧 (manifest) は ZIP の実ファイルから決定的に作り、その SHA を台帳に固定する。 */
async function record(p) {
  const zip = await JSZip.loadAsync(p.bytes);
  const prefix = zip.file("data.csv") ? "" : `${p.id}/`;
  const files = [];
  for (const entry of Object.values(zip.files).filter((f) => !f.dir)) {
    const bytes = await entry.async("nodebuffer");
    files.push({ path: entry.name.slice(prefix.length), bytes: bytes.length, sha256: sha256(bytes) });
  }
  files.sort((a, b) => (a.path < b.path ? -1 : 1));
  const manifest = `${JSON.stringify({ productId: p.id, version, archiveSha256: p.sha, files }, null, 2)}\n`;
  const file = path.join(HERE, datasetPath("products.note-pack-deliveries"));
  const ledger = JSON.parse(fs.readFileSync(file, "utf8"));
  const old = ledger.packs[p.id]._delivery;
  if (old.archive.sha256 === p.sha) { console.log(`${p.id}: 台帳は更新済み`); return; }
  const { originalManifestSha256: _original, ...kept } = old;
  ledger.packs[p.id]._delivery = {
    ...kept, artifactDirectory: `.local/data-packs/${p.id}/${version}`, manifestSha256: sha256(manifest),
    officeValidation: "verified", verifiedAt: opt["office-verified"],
    _note: `note に添付した ${version} (${path.basename(old.artifactDirectory)} の地図の境界・出典・許諾・PowerPoint の図を直した版。作り方と確認は ${opt.report})。添付 ZIP の正本は private R2 ${p.key}。manifest は ZIP の実ファイルから作る (replace-pack-attachments.mjs record)。Office は ${opt["office-verified"]} に Windows の Microsoft 365 実機で確認。Mac 版 Office は未確認。1 つ前の添付は ${old.archive.key}。`,
    archive: { bucket: "stats47-private", key: p.key, sha256: p.sha, bytes: p.bytes.length },
  };
  assertDatasetShape("products.note-pack-deliveries", ledger);
  fs.writeFileSync(file, `${JSON.stringify(ledger, null, 2)}\n`);
  console.log(`${p.id}: 台帳を ${version} へ進めた`);
}

async function onNote() {
  const session = await fromRoot("packages/ops/src/note/lib/note-session.mjs");
  const patch = await fromRoot("packages/ops/src/note/patch-note-paid-landing.mjs");
  const ctx = await session.launchVerifiedContext();
  const headers = { "User-Agent": session.UA, "X-Requested-With": "XMLHttpRequest" };
  const publicNote = async (key) => (await (await fetch(`https://note.com/api/v3/notes/${key}?ts=${Date.now()}`, { headers: { "user-agent": "Mozilla/5.0" } })).json()).data;

  /** アップロード直後は note の処理が終わるまで 204 が返る (2026-12-22 実測で 1〜2 分)。 */
  async function download(url) {
    for (let i = 0; i < 24; i += 1) {
      const r = await ctx.request.get(url, { headers });
      if (r.status() === 200) return r.body();
      if (r.status() !== 204) throw new Error(`添付のダウンロードが HTTP ${r.status()}`);
      await new Promise((done) => setTimeout(done, 10_000));
    }
    throw new Error("添付が 4 分待っても受け取れない");
  }

  async function check(p, article, noteKey, expected) {
    const live = await patch.fetchOwnerNote(ctx, noteKey);
    const { free, pay } = patch.splitPublishedBody(String(live.body), live.separator);
    const figures = attachments(live.body);
    const url = attachmentUrl(figures[0] ?? "");
    const file = url ? await download(url) : Buffer.alloc(0);
    const outside = await publicNote(noteKey);
    const checks = {
      published: live.status === "published" && live.user?.urlname === "stats47",
      price: Number(live.price) === Number(article.priceJpy),
      oneAttachment: figures.length === 1 && figures[0].includes(p.fileName),
      registered: (live.embedded_contents ?? []).some((e) => figures[0]?.includes(`embedded-content-key="${e.key}"`)),
      downloadSha: sha256(file) === p.sha,
      paidHidden: String(outside.body) === free && !JSON.stringify(outside).includes(p.fileName),
      license: !LICENSE_FIXES[p.id] || (free.includes(`「${LICENSE}」`) && pay.includes(`「${LICENSE}」`) && !live.body.includes(LICENSE_FIXES[p.id].scope)),
      ...(expected && { title: live.name === expected.name, tags: live.hashtag_notes?.length === expected.tags, free: free === expected.free, pay: maskAttachments(pay) === maskAttachments(expected.pay) }),
    };
    return { failed: Object.keys(checks).filter((k) => !checks[k]), count: Object.keys(checks).length };
  }

  /** 書き込みの前に、公開状態・所有者・価格を確かめて今の本文を控える。 */
  async function current(p, article, noteKey) {
    const published = await patch.fetchOwnerNote(ctx, noteKey);
    if (published.status !== "published" || published.user?.urlname !== "stats47") throw new Error("公開状態か所有者が違う");
    if (Number(published.price) !== Number(article.priceJpy)) throw new Error(`価格が台帳と違う (${published.price})`);
    fs.writeFileSync(path.join(STATE, `${p.id}-before-${Date.now()}.json`), JSON.stringify(published));
    return { published, before: patch.splitPublishedBody(String(published.body), published.separator) };
  }

  async function publish(p, article, noteKey, published, { free, pay }) {
    await patch.publishEditedBody(ctx, noteKey, published, { freeBody: free, payBody: pay, separator: published.separator });
    const expected = { name: published.name, tags: published.hashtag_notes?.length, free, pay };
    let result;
    for (let i = 0; i < 6; i += 1) {
      await new Promise((r) => setTimeout(r, 2_000));
      result = await check(p, article, noteKey, expected);
      if (!result.failed.length) break;
    }
    if (result.failed.length) throw new Error(`公開後の確認で不一致: ${result.failed.join(", ")}`);
    console.log(`${p.id}: 公開した・公開後の確認 ${result.count} 項目 ok ${article.noteUrl}`);
  }

  async function text(p, article, noteKey) {
    const { published, before } = await current(p, article, noteKey);
    if (!before.pay.includes(p.fileName)) throw new Error("添付がまだ新しい版でない (先に update)");
    const next = describePackContents(before, p);
    if (!opt.commit) { console.log(`${p.id}: dry-run ok`); return; }
    await publish(p, article, noteKey, published, next);
  }

  async function update(p, article, noteKey) {
    const { published, before } = await current(p, article, noteKey);
    const oldName = `${p.id}-${path.basename(deliveries[p.id]._delivery.artifactDirectory)}.zip`;
    const fix = LICENSE_FIXES[p.id];
    const compose = (native, image) => {
      let free = image ? replaceSampleImage(before.free, image) : before.free;
      let pay = replaceAttachment(before.pay, oldName, native);
      if (fix) {
        free = replaceOnce(free, `「${fix.scope}」`, `「${LICENSE}」`);
        pay = replaceOnce(replaceOnce(pay, `「${fix.name}」`, "「1 法人ライセンス」"), `「${fix.scope}」`, `「${LICENSE}」`);
      }
      return describePackContents({ free, pay }, p);
    };
    // アップロードの前に、仮の値で全部の置き換えが 1 か所ずつ当たることを確かめる (枠を無駄にしない)
    const png = samplePng(p);
    compose({ key: "embdryrun", html: "" }, png && { url: "https://example.invalid/x.png", width: 1, height: 1 });
    if (!opt.commit) { console.log(`${p.id}: dry-run ok (${oldName} → ${p.fileName}${fix ? "・許諾の文 3 か所" : ""}${png ? "・見本の地図" : "・見本の地図は変えない"}・下書き ${published.has_draft})`); return; }
    const uploaded = await once(`${p.id}-${p.sha.slice(0, 12)}-zip`, async () => {
      const token = (await ctx.cookies("https://note.com")).find((c) => c.name === "XSRF-TOKEN")?.value;
      const r = await ctx.request.post("https://note.com/api/v2/attachments/upload", { timeout: 180_000,
        headers: { ...headers, ...(token && { "X-XSRF-TOKEN": decodeURIComponent(token) }) },
        multipart: { file: { name: p.fileName, mimeType: "application/zip", buffer: p.bytes }, file_name: p.fileName, note_key: noteKey } });
      const text = await r.text();
      let data; try { data = JSON.parse(text).data; } catch { throw new Error(`添付の応答が JSON でない (HTTP ${r.status()})`); }
      if (!r.ok()) throw new Error(`添付のアップロードが失敗 (HTTP ${r.status()}): ${text.slice(0, 200)}`);
      return data;
    });
    const native = parseUpload(uploaded, p.fileName);
    const stored = await download(attachmentUrl(native.html));
    if (sha256(stored) !== p.sha) throw new Error("アップロードした添付の SHA が候補と違う (記事は未変更)");
    const image = png && await once(`${p.id}-${sha256(fs.readFileSync(png)).slice(0, 12)}-png`, () => patch.uploadImage(ctx, png));
    await publish(p, article, noteKey, published, compose(native, image && { url: image.uploadedUrl, width: image.width, height: image.height }));
  }

  try {
    for (const p of packs) {
      const sold = products.filter((x) => x.channel === "note" && x.productId === p.id && x.status === "published");
      const article = sold.length === 1 ? articles.find((a) => a.key === sold[0].key) : null;
      if (!article) throw new Error(`${p.id}: 記事が台帳に無い`);
      const noteKey = article.noteUrl.split("/n/")[1];
      try {
        if (mode === "text") { await text(p, article, noteKey); continue; }
        if (mode === "update") { await update(p, article, noteKey); continue; }
        const { failed, count } = await check(p, article, noteKey);
        console.log(`${p.id}: ${failed.length ? `不一致 ${failed.join(", ")}` : `${count} 項目 ok`}`);
        if (failed.length) process.exitCode = 1;
        else if (mode === "record" && opt.commit) await record(p);
      } catch (error) { throw new Error(`${p.id}: ${error.message}`); }
    }
  } finally { await ctx.close(); }
}

await (mode === "store" ? store() : onNote());
