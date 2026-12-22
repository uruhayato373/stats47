/**
 * 販売中のデータ集 (P-01〜P-12・P-14) の ZIP から、地図の図形だけを e-Stat の国勢調査の境界へ替えた差し替え候補を作る
 * (DATA-PACK-BUNDLE-01・2026-11-22 オーナー決定)。販売中の添付・note・R2 は変更しない。
 *
 *   npx tsx .claude/scripts/products/rebuild-sold-pack-maps.ts --version v5-YYYYMMDD-boundary[-rN] [--only P-03,P-11]
 *
 * 替えるもの: PowerPoint の地図スライドの県の図形と出典の行・地図の PNG / SVG・SOURCES.csv・LICENSE-ja.txt。
 * SOURCES.csv は、今の収録データと値が全県一致した指標だけ、出典の書き方 (調査名・表名・URL・加工式・注意事項) を今の台帳へそろえる。
 * 取得日は販売中の値を取った日のまま残す。今の収録データに無い指標の行は変えない。LICENSE-ja.txt は今の商品台帳の許諾範囲で作り直す。
 * --only <ID> --sample "<指標>（<年>）" は、作った候補の data.csv から記事の見本用の地図 sample-map.png だけを描く (ZIP は変えない)。
 * 許諾範囲が販売中と違う商品は、PDF の出典と許諾のページも作り直す (先に販売中の PDF を描き直して一致を確かめる)。
 * PowerPoint は、Windows の実機確認で見つかった点も直す (generators/pptx.ts と同じ関数・定数を使う):
 * 一覧表の列幅・棒の値の小数の桁・見出しの文字サイズ・棒の並び (1 位を一番上・横軸の数字は下・横軸は 0 から)。値と文言は変えない。
 * それ以外 (data.csv・Excel・ほかの商品の PDF・PowerPoint のほかの部分) は販売中の版とバイト単位で同じまま収録する。
 *
 * 県の取り違えを防ぐため、書き換える前に旧境界 (国土数値情報) から同じ図形を作り、販売中の図形と完全一致することを確かめる。
 * 塗り色も data.csv の値から計算し直して一致を確かめる。どれか 1 つでも外れたら、その商品の ZIP は書かない。
 *
 * 出力: .local/data-packs/_candidates/<version>/<ID>/ (git 外・非公開) と report.json
 * 前提: .local/data-packs/_boundary/ (build-prefecture-boundary.mts)・_sold-archives/<ID>/<sha256>.zip (非公開 R2 の固定版)
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import type { Geometry } from "geojson";
import JSZip from "jszip";
import { decodePDFRawStream, PDFArray, PDFDocument, PDFRawStream } from "pdf-lib";
import sharp from "sharp";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { datasetPath } from "../../../config/datasets.mjs";
import { prefCodeFromTopoProperties } from "../../../packages/area/src";
import { SITE } from "../../../packages/data-configs/src";
import type { ProductDefinition } from "../../../packages/product-factory/src/catalog/types";
import { classifyChoropleth } from "../../../packages/product-factory/src/charts/chart-spec";
import { LICENSE_REGISTRY } from "../../../packages/product-factory/src/catalog/licenses";
import { ALL_PRODUCTS } from "../../../packages/product-factory/src/catalog/products";
import { normalizeDataset, type Dataset } from "../../../packages/product-factory/src/data/dataset";
import { loadPackSnapshotDatasets } from "../../../packages/product-factory/src/data/pack-snapshot";
import { PREFECTURES } from "../../../packages/product-factory/src/data/prefectures";
import { serializeSourcesCsv, type SourceRow } from "../../../packages/product-factory/src/data/sources";
import { buildDatabookPdf } from "../../../packages/product-factory/src/generators/databook-pdf";
import { barAxisMin, barLabelFormat, buildMapPoints, hex, TABLE_COL_W, TITLE_FONT_SIZE, titleFontSize, type PptxPoint } from "../../../packages/product-factory/src/generators/pptx";
import { renderChoroplethSvg } from "../../../packages/product-factory/src/generators/svg-map";
import { renderLicenseText } from "../../../packages/product-factory/src/licenses/license-text";
import {
  PREFECTURE_BOUNDARY_COVERAGE_NOTE, PREFECTURE_BOUNDARY_NOTICE, PREFECTURE_BOUNDARY_SHORT, prefectureBoundarySourceRow, type PrefectureBoundary,
} from "../../../packages/product-factory/src/maps/prefecture-boundary";
import { JAPAN_CLIP, loadPrefectureGeometry } from "../../../packages/product-factory/src/maps/prefecture-geometry";

const ROOT = path.resolve(__dirname, "../../..");
const { values: args } = parseArgs({ options: { version: { type: "string" }, only: { type: "string" }, sample: { type: "string" } } });
const version = args.version ?? "";
if (!/^v\d+-\d{8}-boundary(-r\d+)?$/.test(version)) throw new Error("--version v5-YYYYMMDD-boundary[-rN] が要る");
const BASE = path.dirname(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim());
const PACKS = path.join(BASE, ".local/data-packs");
const OUT = path.join(PACKS, "_candidates", version);
const ZIP_DATE = new Date(`${version.slice(3, 7)}-${version.slice(7, 9)}-${version.slice(9, 11)}T00:00:00Z`);
const EMU = 914400;
const sha = (b: Buffer | string): string => createHash("sha256").update(b).digest("hex");

/** 旧境界 (販売中の版が使ったもの)。県の照合だけに使い、出力には入れない。 */
function legacyBoundary(): PrefectureBoundary {
  const topo = JSON.parse(fs.readFileSync(path.join(ROOT, "apps/remotion/public/prefecture.topojson"), "utf8")) as Topology;
  const fc = feature(topo, topo.objects.pref as GeometryCollection) as { features: { geometry: Geometry; properties: Record<string, string> }[] };
  return {
    type: "FeatureCollection",
    features: fc.features.map((f) => ({ type: "Feature", geometry: f.geometry, properties: { code: prefCodeFromTopoProperties(f.properties), name: f.properties.N03_001 } })),
  } as PrefectureBoundary;
}

/** pptxgenjs と同じ形の <a:path> の中身。 */
function pathXml(points: readonly PptxPoint[]): string {
  return points.map((p) => {
    if ("close" in p) return "<a:close />";
    const pt = `<a:pt x="${Math.round(p.x * EMU)}" y="${Math.round(p.y * EMU)}" />`;
    return p.moveTo ? `<a:moveTo>${pt}</a:moveTo>` : `<a:lnTo>${pt}</a:lnTo>`;
  }).join("");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { rows[rows.length - 1].push(cell); cell = ""; }
    else if (c === "\n") { rows[rows.length - 1].push(cell.replace(/\r$/, "")); cell = ""; rows.push([]); }
    else cell += c;
  }
  if (cell || rows[rows.length - 1].length) rows[rows.length - 1].push(cell);
  return rows.filter((r) => r.length > 1);
}

/** 販売中の data.csv の列を指標に戻す。見出しは「指標（単位・年）」、出典は SOURCES.csv の同じ並びの行。 */
function readDatasets(dataCsv: string, sourcesCsv: string): Dataset[] {
  const rows = parseCsv(dataCsv);
  const sources = parseCsv(sourcesCsv).slice(1);
  const columns = rows[0].slice(2, -1);
  if (columns.length !== sources.length) throw new Error(`data.csv の指標 ${columns.length} ≠ SOURCES.csv の行 ${sources.length}`);
  return columns.map((head, i) => {
    const m = head.match(/^(.*)（([^（）]*(?:（[^（）]*）[^（）]*)*)・(\d{4})）$/);
    if (!m) throw new Error(`data.csv の見出しを読めない: ${head}`);
    const [surveyName, tableName, statsDataId, url, year, retrievedAt, unit, transform, notes] = sources[i];
    const source: SourceRow = { surveyName, tableName, statsDataId, url, year, retrievedAt, unit, transform, notes };
    return normalizeDataset({
      indicator: m[1], unit: m[2], year: m[3], source,
      values: rows.slice(1).map((r) => ({ code: r[0], value: r[i + 2] === "" ? null : Number(r[i + 2]) })),
    });
  });
}

/** 今の収録データと指標・単位・年・全県の値が一致した行だけ、出典の書き方を今の台帳へそろえる。取得日は販売中のまま。 */
function refreshSources(id: string, sold: readonly Dataset[]): { rows: SourceRow[]; refreshed: number; kept: number } {
  const current = new Map((loadPackSnapshotDatasets(id)?.datasets ?? []).map((d) => [`${d.indicator}|${d.unit}|${d.year}`, d]));
  let refreshed = 0;
  let kept = 0;
  const rows = sold.map((d) => {
    const now = current.get(`${d.indicator}|${d.unit}|${d.year}`);
    if (!now) { kept += 1; return d.source; }
    if (now.values.some((v, i) => v.value !== d.values[i].value)) throw new Error(`今の収録データと値が違う: ${d.indicator}`);
    refreshed += 1;
    return { ...now.source, retrievedAt: d.source.retrievedAt };
  });
  return { rows, refreshed, kept };
}

const colorsOf = (ds: Dataset): Map<string, string> =>
  new Map(classifyChoropleth(ds, { classes: 5, paletteId: "blues-sequential" }).bins.map((b) => [b.code5, hex(b.color)]));
const unescapeXml = (s: string): string => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

const legacyGeo = loadPrefectureGeometry(1000, JAPAN_CLIP, { boundary: legacyBoundary(), tolerance: 0 });
const legacyPath = new Map([...buildMapPoints(legacyGeo)].map(([code, pts]) => [pathXml(pts), code]));
const newGeo = loadPrefectureGeometry(1000, JAPAN_CLIP);
const newPath = new Map([...buildMapPoints(newGeo)].map(([code, pts]) => [code, pathXml(pts)]));
if (legacyPath.size !== PREFECTURES.length || newPath.size !== PREFECTURES.length) throw new Error(`境界の県の数: 旧 ${legacyPath.size}・新 ${newPath.size}`);

const SHAPE = /(<a:custGeom>.*?<a:path [^>]*>)(.*?)(<\/a:path><\/a:pathLst><\/a:custGeom><a:solidFill><a:srgbClr val=")([0-9A-Fa-f]{6})/gs;

/** 地図スライド 1 枚の図形を替える。県と塗り色の照合に外れたら投げる。 */
function replaceSlide(xml: string, datasets: readonly Dataset[]): string {
  const texts = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => unescapeXml(m[1]));
  const title = texts[0].replace(/^地図：/, "");
  const hits = datasets.filter((d) => `${d.indicator}（${d.year}）` === title);
  if (hits.length === 0) throw new Error(`地図の題と一致する指標が data.csv に無い: ${title}`);
  const seen = new Map<string, string>();
  const out = xml.replace(SHAPE, (_all, head: string, body: string, mid: string, fill: string) => {
    const code = legacyPath.get(body);
    if (!code) throw new Error(`${title}: 旧境界と一致しない図形がある`);
    seen.set(code, fill.toUpperCase());
    return `${head}${newPath.get(code)}${mid}${fill}`;
  });
  if (seen.size !== PREFECTURES.length) throw new Error(`${title}: 照合できた県 ${seen.size}`);
  if (!hits.some((d) => { const c = colorsOf(d); return [...seen].every(([code, fill]) => c.get(code)?.toUpperCase() === fill); })) throw new Error(`${title}: 塗り色が data.csv の値と合わない`);
  const footer = texts[texts.length - 1];
  if (!footer.startsWith("出典：") || !footer.endsWith(`／ ${SITE.domain}`)) throw new Error(`${title}: 出典の行の形が違う: ${footer}`);
  const at = out.lastIndexOf(`／ ${SITE.domain}</a:t>`);
  return `${out.slice(0, at)}／${PREFECTURE_BOUNDARY_SHORT}${out.slice(at)}`;
}

/** 決まった回数だけ置き換える。回数が違えば、想定と違う XML なので投げる。 */
function swap(xml: string, from: string, to: string, times: number, what: string): string {
  const parts = xml.split(from);
  if (parts.length !== times + 1) throw new Error(`${what}: 置き換える箇所が ${times} でなく ${parts.length - 1}`);
  return parts.join(to);
}

const grid = (cols: readonly number[]): string => `<a:tblGrid>${cols.map((w) => `<a:gridCol w="${Math.round(w * EMU)}"/>`).join("")}</a:tblGrid>`;
const SOLD_GRID = grid([1.4, 0.65, 1.4, 0.65, 1.4, 0.65]);

/** 見出しを 1 行に収まる文字サイズにし、一覧表の列を広げる。 */
function fixSlideLayout(xml: string, name: string): { xml: string; title: boolean; table: boolean } {
  let out = xml;
  const at = `sz="${TITLE_FONT_SIZE * 100}"`;
  const title = unescapeXml(xml.match(/<a:t>([^<]*)<\/a:t>/)?.[1] ?? "");
  const size = titleFontSize(title);
  const smaller = xml.includes(at) && size < TITLE_FONT_SIZE;
  if (smaller) out = swap(out, at, `sz="${size * 100}"`, 2, `${name} 見出し`);
  const table = xml.includes("<a:tbl>");
  if (table) out = swap(out, SOLD_GRID, grid(TABLE_COL_W), 1, `${name} 一覧表`);
  return { xml: out, title: smaller, table };
}

/** 棒の値を小数の桁まで出し、1 位を一番上にする。 */
function fixChart(xml: string, name: string): { xml: string; decimals: boolean } {
  if (!xml.includes('<c:barDir val="bar"/>')) throw new Error(`${name}: 横棒のグラフでない`);
  const vals = [...(xml.match(/<c:val>[\s\S]*?<\/c:val>/)?.[0] ?? "").matchAll(/<c:v>([^<]*)<\/c:v>/g)].map((m) => Number(m[1]));
  if (vals.length !== 10 || vals.some((v, i) => !Number.isFinite(v) || (i > 0 && v > vals[i - 1]))) throw new Error(`${name}: 値が大きい順の 10 件でない`);
  const format = barLabelFormat(vals);
  let out = swap(xml, '<c:numFmt formatCode="#,##0" sourceLinked="0"/>', `<c:numFmt formatCode="${format}" sourceLinked="0"/>`, 2, `${name} 値の書式`);
  out = out.replace(/<c:catAx>[\s\S]*?<\/c:catAx>/, (ax) => swap(ax, '<c:orientation val="minMax"/>', '<c:orientation val="maxMin"/>', 1, `${name} 県名の軸`));
  out = out.replace(/<c:valAx>[\s\S]*?<\/c:valAx>/, (ax) => swap(
    swap(ax, '<c:crosses val="autoZero"/>', '<c:crosses val="max"/>', 1, `${name} 値の軸`),
    '<c:tickLblPos val="low"/>', '<c:tickLblPos val="nextTo"/>', 1, `${name} 値の軸のラベル`,
  ));
  if (barAxisMin(vals) === 0) out = out.replace(/<c:valAx>[\s\S]*?<\/c:valAx>/, (ax) => swap(ax, '<c:orientation val="minMax"/>', '<c:orientation val="minMax"/><c:min val="0"/>', 1, `${name} 横軸の起点`));
  return { xml: out, decimals: format !== "#,##0" };
}

/** 販売中の PNG を旧境界で描き直し、見た目が一致する指標を探す (代表の指標の特定)。 */
async function findPrimary(datasets: readonly Dataset[], soldPng: Buffer): Promise<Dataset> {
  const small = async (b: Buffer): Promise<Buffer> => sharp(b).resize(400, 480, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const target = await small(soldPng);
  const legacySmall = loadPrefectureGeometry(1000, JAPAN_CLIP, { boundary: legacyBoundary(), tolerance: 1.5 });
  const groups = new Map<string, Dataset[]>();
  for (const d of datasets) { const k = [...colorsOf(d).values()].join(); groups.set(k, [...(groups.get(k) ?? []), d]); }
  // 県ごとの塗り色で候補を絞り、残りだけ描いて比べる
  const raw = await sharp(soldPng).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let best: { d: Dataset; diff: number } | null = null;
  for (const group of groups.values()) {
    const d0 = group[0];
    const c = colorsOf(d0);
    const scale = ((620 - 16) / legacySmall.width) * (raw.info.width / 620);
    // 題が 1 行 (38) と 2 行 (64) のどちらでもよいよう、両方の位置で見る
    const misses = [38, 64, 90].map((titleH) => {
      let bad = 0;
      for (const s of legacySmall.shapes) {
        const ring = [...s.rings].sort((a, b) => b.length - a.length)[0];
        const cx = ring.reduce((t, p) => t + p.x, 0) / ring.length;
        const cy = ring.reduce((t, p) => t + p.y, 0) / ring.length;
        const x = Math.round(8 * (raw.info.width / 620) + cx * scale);
        const y = Math.round(titleH * (raw.info.width / 620) + cy * scale);
        const o = (y * raw.info.width + x) * 3;
        const px = [raw.data[o], raw.data[o + 1], raw.data[o + 2]].map((v) => (v ?? 0).toString(16).padStart(2, "0")).join("").toUpperCase();
        if (px !== c.get(s.code5)?.toUpperCase()) bad += 1;
      }
      return bad;
    });
    if (Math.min(...misses) > 12) continue;
    for (const d of group) {
      const buf = await small(await sharp(Buffer.from(svgFor(d, legacyGeo, false))).resize(1600, undefined, { fit: "inside" }).png().toBuffer());
      let diff = 0;
      for (let i = 0; i < buf.length; i += 1) diff += Math.abs(buf[i] - target[i]);
      diff /= buf.length;
      if (!best || diff < best.diff) best = { d, diff };
    }
  }
  if (!best || best.diff > 0.05) throw new Error(`PNG の代表の指標を特定できない (最小の差 ${best?.diff ?? "なし"} ${best?.d.indicator ?? ""})`);
  return best.d;
}

function svgFor(d: Dataset, geo: typeof newGeo, withBoundary: boolean): string {
  return renderChoroplethSvg(geo, classifyChoropleth(d, { classes: 5, paletteId: "blues-sequential" }), {
    width: 620,
    title: `${d.indicator}（${d.year}）`,
    footer: `出典：${d.source.surveyName}／${withBoundary ? `${PREFECTURE_BOUNDARY_SHORT}／` : ""}${SITE.domain}`,
  });
}

/** PDF の各ページの描画命令 (日付などの付帯情報を除いた中身)。 */
async function pdfPages(bytes: Buffer): Promise<{ title: string; pages: string[] }> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const streams = contents instanceof PDFArray ? contents.asArray().map((ref) => doc.context.lookup(ref)) : [contents];
    return streams.map((st) => {
      if (!(st instanceof PDFRawStream)) throw new Error("PDF のページの中身を読めない");
      return Buffer.from(decodePDFRawStream(st).decode()).toString("latin1").replace(/\/NotoSansJP[^ ]*/g, "/F");
    }).join("");
  });
  return { title: doc.getTitle() ?? "", pages };
}

/** 販売中の PDF を同じ入力で描き直して全ページ一致を確かめてから、出典と許諾だけを今の台帳にした PDF を作る。 */
async function rebuildPdf(sold: Buffer, soldProduct: ProductDefinition, product: ProductDefinition, datasets: readonly Dataset[], rows: readonly SourceRow[]): Promise<Buffer> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sold-pdf-"));
  try {
    const file = path.join(dir, "databook.pdf");
    const before = await pdfPages(sold);
    await buildDatabookPdf(soldProduct, before.title, datasets, file);
    const redraw = await pdfPages(fs.readFileSync(file));
    const diff = before.pages.findIndex((x, i) => x !== redraw.pages[i]);
    if (diff >= 0 || before.pages.length !== redraw.pages.length) throw new Error(`PDF の描き直しが販売中と一致しない (${diff + 1} ページ目・${before.pages.length} / ${redraw.pages.length} ページ)`);
    await buildDatabookPdf(product, before.title, datasets.map((d, i) => ({ ...d, source: rows[i] })), file);
    const doc = await PDFDocument.load(fs.readFileSync(file), { updateMetadata: false });
    doc.setCreationDate(ZIP_DATE);
    doc.setModificationDate(ZIP_DATE);
    return Buffer.from(await doc.save());
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function rebuild(id: string, soldSha: string) {
  const sold = fs.readFileSync(path.join(PACKS, "_sold-archives", id, `${soldSha}.zip`));
  if (sha(sold) !== soldSha) throw new Error("販売中の版の ZIP の SHA が台帳と違う");
  const zip = await JSZip.loadAsync(sold);
  const names = Object.values(zip.files).filter((f) => !f.dir).map((f) => f.name);
  const find = (suffix: string): string | undefined => names.find((n) => n === suffix || n.endsWith(`/${suffix}`));
  const text = async (n: string): Promise<string> => zip.file(n)!.async("string");
  const [dataN, srcN, licN, pptN] = ["data.csv", "SOURCES.csv", "LICENSE-ja.txt", "product.pptx"].map((n) => find(n)!);
  const sourcesCsv = await text(srcN);
  const datasets = readDatasets(await text(dataN), sourcesCsv);
  const changed = new Map<string, Buffer>();

  const ppt = await JSZip.loadAsync(await zip.file(pptN)!.async("nodebuffer"));
  let [slides, titles, tables, charts, decimalCharts] = [0, 0, 0, 0, 0];
  for (const f of Object.values(ppt.files).filter((x) => /^ppt\/slides\/slide\d+\.xml$/.test(x.name))) {
    const xml = await f.async("string");
    const map = xml.includes("<a:custGeom>");
    const fixed = fixSlideLayout(map ? replaceSlide(xml, datasets) : xml, f.name);
    if (map) slides += 1;
    if (fixed.title) titles += 1;
    if (fixed.table) tables += 1;
    if (fixed.xml !== xml) ppt.file(f.name, fixed.xml, { date: ZIP_DATE, createFolders: false });
  }
  for (const f of Object.values(ppt.files).filter((x) => /^ppt\/charts\/chart\d+\.xml$/.test(x.name))) {
    const fixed = fixChart(await f.async("string"), f.name);
    ppt.file(f.name, fixed.xml, { date: ZIP_DATE, createFolders: false });
    charts += 1;
    if (fixed.decimals) decimalCharts += 1;
  }
  if (tables !== slides || charts !== slides) throw new Error(`地図 ${slides} 枚に対して一覧表 ${tables} 枚・グラフ ${charts} 個`);
  if (slides === 0) throw new Error("地図スライドが無い");
  changed.set(pptN, await ppt.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));

  const pngN = find("assets/choropleth-map.png");
  const svgN = find("assets/choropleth-map.svg");
  if (!pngN) throw new Error("地図の PNG が無い");
  const primary = await findPrimary(datasets, await zip.file(pngN)!.async("nodebuffer"));
  const svg = svgFor(primary, newGeo, true);
  changed.set(pngN, await sharp(Buffer.from(svg)).resize(1600, undefined, { fit: "inside" }).png().toBuffer());
  if (svgN) {
    if ((await text(svgN)) !== svgFor(primary, legacyGeo, false)) throw new Error("SVG が旧境界の描き直しと一致しない");
    changed.set(svgN, Buffer.from(svg));
  }

  if (serializeSourcesCsv(datasets.map((d) => d.source)) !== sourcesCsv) throw new Error("SOURCES.csv を読み書きして元に戻らない");
  const sources = refreshSources(id, datasets);
  changed.set(srcN, Buffer.from(serializeSourcesCsv([...sources.rows, prefectureBoundarySourceRow()])));
  const product = ALL_PRODUCTS.find((p) => p.id === id);
  if (!product) throw new Error("商品台帳に無い");
  const soldLicense = await text(licN);
  const license = renderLicenseText(product.licenseId, sources.rows, [`地図の境界: ${PREFECTURE_BOUNDARY_NOTICE}。${PREFECTURE_BOUNDARY_COVERAGE_NOTE}`]);
  changed.set(licN, Buffer.from(license));
  const [soldScope, scope] = [soldLicense, license].map((t) => t.match(/^- 利用範囲: (.*)$/m)?.[1] ?? "");
  if (soldScope !== scope) {
    // PDF の末尾にも利用範囲が書いてあるので、許諾が変わった商品だけ PDF も作り直す
    const soldLicenseId = Object.entries(LICENSE_REGISTRY).find(([, l]) => l.scope === soldScope)?.[0];
    const pdfN = find("databook.pdf");
    if (!soldLicenseId || !pdfN) throw new Error(`販売中の許諾範囲を台帳から引けない: ${soldScope}`);
    changed.set(pdfN, await rebuildPdf(await zip.file(pdfN)!.async("nodebuffer"), { ...product, licenseId: soldLicenseId }, product, datasets, sources.rows));
  }

  const out = new JSZip();
  for (const n of names) out.file(n, changed.get(n) ?? (await zip.file(n)!.async("nodebuffer")), { date: ZIP_DATE, createFolders: false });
  const bytes = await out.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 }, platform: "UNIX" });
  const dir = path.join(OUT, id);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${id.toLowerCase()}-${version}.zip`);
  fs.writeFileSync(file, bytes);
  return { id, baseSha256: soldSha, zip: path.relative(BASE, file), sha256: sha(bytes), bytes: bytes.length, soldBytes: sold.length, mapSlides: slides, tables, charts, decimalCharts, smallerTitles: titles, sourcesRefreshed: sources.refreshed, sourcesKept: sources.kept, soldScope, scope, primary: `${primary.indicator}（${primary.year}）`, changed: [...changed.keys()], unchanged: names.filter((n) => !changed.has(n)) };
}

/** 記事の説明文と同じ指標の地図を、候補 ZIP の値と新しい境界で描く。 */
async function drawSample(id: string, title: string): Promise<void> {
  const dir = path.join(OUT, id);
  const zip = await JSZip.loadAsync(fs.readFileSync(path.join(dir, `${id.toLowerCase()}-${version}.zip`)));
  const text = async (suffix: string): Promise<string> => zip.file(Object.keys(zip.files).find((n) => n === suffix || n.endsWith(`/${suffix}`))!)!.async("string");
  const rows = parseCsv(await text("SOURCES.csv"));
  // 候補の SOURCES.csv は末尾に境界の行が 1 つ多い
  const hits = readDatasets(await text("data.csv"), serializeSourcesCsv(rows.slice(1, -1).map(([surveyName, tableName, statsDataId, url, year, retrievedAt, unit, transform, notes]) => ({ surveyName, tableName, statsDataId, url, year, retrievedAt, unit, transform, notes }))))
    .filter((d) => `${d.indicator}（${d.year}）` === title);
  if (hits.length !== 1) throw new Error(`${id}: 見本の指標が 1 つに決まらない (${hits.length}): ${title}`);
  fs.writeFileSync(path.join(dir, "sample-map.png"), await sharp(Buffer.from(svgFor(hits[0], newGeo, true))).resize(1600, undefined, { fit: "inside" }).png().toBuffer());
  console.log(`${id}: 見本の地図 ${title}`);
}

async function main(): Promise<void> {
  if (args.sample) { await drawSample(args.only ?? "", args.sample); return; }
  const deliveries = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("products.note-pack-deliveries")), "utf8")).packs as Record<string, { _delivery: { archive: { sha256: string } } }>;
  const only = args.only?.split(",");
  const report: Awaited<ReturnType<typeof rebuild>>[] = [];
  const failures: string[] = [];
  for (const [id, p] of Object.entries(deliveries).filter(([k]) => !only || only.includes(k))) {
    try {
      const r = await rebuild(id, p._delivery.archive.sha256);
      report.push(r);
      console.log(`${id}: 地図・一覧表・グラフ ${r.mapSlides} 枚ずつ (小数のグラフ ${r.decimalCharts}・見出しを縮めた ${r.smallerTitles} 枚)・代表 ${r.primary}・${(r.soldBytes / 1e6).toFixed(1)} → ${(r.bytes / 1e6).toFixed(1)} MB`);
    } catch (e) {
      failures.push(`${id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (failures.length) { console.error(`作れなかった商品:\n- ${failures.join("\n- ")}`); process.exit(1); }
  if (!only) fs.writeFileSync(path.join(OUT, "report.json"), `${JSON.stringify({ version, packs: report }, null, 2)}\n`);
}

main().catch((e: unknown) => { console.error(e); process.exit(1); });
