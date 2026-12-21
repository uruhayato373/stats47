/**
 * 販売用の納品候補 ZIP を作り、展開して検査し、台帳 products.delivery-candidates に記録する (DATA-PACK-ROLLOUT-01 PHASE 14・15)。
 * 販売中の添付・note・R2 は変更しない。出力は .local/data-packs/_candidates/<revision>/ (git 外・非公開)。
 *
 *   npx tsx .claude/scripts/products/build-data-pack-deliveries.ts --revision candidate-YYYYMMDDTHHMMZ [--only P-01,DC-03]
 *
 * 入力:
 * - 販売中の固定版 ZIP: .local/data-packs/_sold-archives/<ID>/<sha256>.zip (非公開 R2 から取得し、台帳の SHA-256 と照合済みのもの)
 * - 検算済みの試作: .local/data-packs/_prototypes/index.json (dataMode real・合格のものだけ使う)
 * 既存商品は「販売中の版のファイルをバイト単位で同一のまま収録し、テンプレート・使い方・収録一覧・変更履歴を足す」改訂版。
 * 横断の候補 (DC-03・04・05・06) は構成元の 2 商品の実データから作る新しい商品の候補で、商品ID は未登録 (候補IDで区別する)。
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import JSZip from "jszip";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { PREFECTURES } from "../../../packages/product-factory/src/data/prefectures";
import { verifyDeliveryCandidate, type CandidateFile, type DeliveryCandidate } from "../../../packages/product-factory/src/build/delivery-candidate";

const ROOT = path.resolve(__dirname, "../../..");
const { values: args } = parseArgs({ options: { revision: { type: "string" }, only: { type: "string" }, "checklist-only": { type: "boolean" } } });
const CHECKLIST_ONLY = Boolean(args["checklist-only"]);
const revision = CHECKLIST_ONLY ? "" : args.revision ?? "";
if (!CHECKLIST_ONLY && !/^candidate-\d{8}T\d{4}Z$/.test(revision)) throw new Error("--revision candidate-YYYYMMDDTHHMMZ が要る (手順書だけを作り直すときは --checklist-only)");
const only = args.only ? new Set(args.only.split(",")) : null;
const commonDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim();
const BASE = path.dirname(commonDir);
const PACKS = path.join(BASE, ".local/data-packs");
const OUT = path.join(PACKS, "_candidates", revision);
if (!CHECKLIST_ONLY && fs.existsSync(OUT)) throw new Error(`同じ revision が既にある (上書きしない): ${OUT}`);
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const ZIP_DATE = new Date("2026-12-21T00:00:00Z"); // ZIP 内の日時を固定し、同じ入力から同じ SHA を作る
const TODAY = new Date().toISOString().slice(0, 10);

interface ProtoEntry { subjectId: string; kind: string; dataMode: string; passed: boolean; output: string; sha256: string; charts?: number; lineage?: { column: string; productId: string; version: string; metricKey: string; year: string; source: string }[] }
const protoIndex = JSON.parse(fs.readFileSync(path.join(PACKS, "_prototypes/index.json"), "utf8")) as { generatedAt: string; entries: ProtoEntry[] };
const protos = new Map(protoIndex.entries.map((e) => [e.subjectId, e]));
function chartsOf(e: ProtoEntry): number { if (!e.charts) throw new Error(`${e.subjectId}: 試作の索引にグラフ数が無い (試作を作り直す)`); return e.charts; }
function proto(id: string): { entry: ProtoEntry; bytes: Buffer } {
  const e = protos.get(id);
  if (!e) throw new Error(`${id}: 試作が無い`);
  if (e.dataMode !== "real" || !e.passed) throw new Error(`${id}: 試作が実データの合格品でない (${e.dataMode}, passed=${e.passed})`);
  const bytes = fs.readFileSync(path.join(BASE, e.output));
  if (sha(bytes) !== e.sha256) throw new Error(`${id}: 試作の実体が索引の SHA と違う`);
  return { entry: e, bytes };
}

const deliveries = readJson(datasetPath("products.note-pack-deliveries")).packs as Record<string, { _delivery: { artifactDirectory: string; archive: { sha256: string; bytes: number; key: string } } }>;
const muniEvidence = readJson(path.join(datasetDir("products.landing-evidence"), "muni-manufacturing.json")) as { sourceArchive: { key: string; sha256: string } };
const landings = (id: string) => { const p = path.join(ROOT, datasetDir("products.landings"), `${id.toLowerCase()}.json`); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) as { displayTitle?: string } : {}; };

function soldArchive(id: string): { bytes: Buffer; version: string; key: string; sha256: string } {
  const ref = id === "MUNI-MANUFACTURING"
    ? { sha256: muniEvidence.sourceArchive.sha256, key: muniEvidence.sourceArchive.key, version: path.basename(muniEvidence.sourceArchive.key, ".zip").replace(/^.*-(v\d+)$/, "$1") }
    : { sha256: deliveries[id]._delivery.archive.sha256, key: deliveries[id]._delivery.archive.key, version: path.basename(deliveries[id]._delivery.artifactDirectory) };
  const file = path.join(PACKS, "_sold-archives", id, `${ref.sha256}.zip`);
  if (!fs.existsSync(file)) throw new Error(`${id}: 販売中の版の ZIP が手元に無い (${file})。非公開 R2 の ${ref.key} を取得して SHA を照合する`);
  const bytes = fs.readFileSync(file);
  if (sha(bytes) !== ref.sha256) throw new Error(`${id}: 販売中の版の ZIP の SHA が台帳と違う`);
  return { bytes, ...ref };
}

interface Added { path: string; bytes: Buffer }
const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csv = (rows: string[][]) => `\uFEFF${rows.map((r) => r.map(csvCell).join(",")).join("\n")}\n`;

function filesCsv(files: CandidateFile[], describe: (p: string) => string): string {
  return csv([["ファイル", "容量 (バイト)", "SHA-256", "この版での扱い", "内容"], ...files.map((f) => [f.path, String(f.bytes), f.sha256, f.origin === "base" ? "前の版と同じ" : "この版で追加", describe(f.path)])]);
}

function describeFile(p: string): string {
  const n = path.basename(p);
  if (n === "data.csv") return "全指標の 47 地域の値 (UTF-8・BOM 付き)";
  if (n === "SOURCES.csv") return "指標ごとの出典・年・単位・加工・注意事項";
  if (n === "LICENSE-ja.txt") return "利用条件 (1 法人ライセンス)";
  if (n === "product.pptx") return "PowerPoint の図版集";
  if (n === "product.xlsx") return "全指標の Excel (表)";
  if (n === "databook.pdf") return "PDF のデータブック";
  if (/choropleth-map\.(png|svg)$/.test(n)) return "色分け地図の見本";
  if (n === "comparison-template.xlsx") return "地域比較テンプレート (地域を選ぶと表とグラフが変わる)";
  if (n === "pref-tile-sample.svg") return "県別タイル図の編集用 SVG";
  if (n === "figure-guide.md") return "図版の貼り方と編集の手順";
  if (n === "join-table.csv") return "地図ソフトで境界と結合するための表";
  if (n === "join-guide.md") return "QGIS での結合手順";
  if (n === "README-ja.md") return "使い方と注意事項";
  if (n === "FILES.csv") return "収録一覧 (ファイル名・容量・SHA-256・前の版との違い)";
  if (n === "CHANGELOG-ja.md") return "変更履歴";
  if (n === "LINEAGE.csv") return "列ごとの構成元 (商品・版・指標・年)";
  if (n === "README.md") return "使い方と注意事項 (前の版の説明)";
  return "";
}

async function pack(c: { subjectId: string; baseVersion: string | null; baseZip: JSZip | null; added: Added[]; required: string[]; workbooks: Record<string, number> }): Promise<{ candidate: DeliveryCandidate; zip: Buffer }> {
  const files: CandidateFile[] = [];
  const out = new JSZip();
  const put = async (p: string, bytes: Buffer, origin: CandidateFile["origin"]) => {
    out.file(p, bytes, { date: ZIP_DATE, binary: true });
    files.push({ path: p, bytes: bytes.length, sha256: sha(bytes), origin });
  };
  if (c.baseZip) for (const f of Object.values(c.baseZip.files).filter((x) => !x.dir).sort((a, b) => a.name.localeCompare(b.name))) await put(f.name, await f.async("nodebuffer"), "base");
  for (const a of c.added.filter((x) => !x.path.endsWith("FILES.csv"))) await put(a.path, a.bytes, "added");
  const listPath = c.added.find((x) => x.path.endsWith("FILES.csv"))!.path;
  // 収録一覧は自分自身の SHA を書けないので、自分以外の一覧 + 自分の行は容量・SHA を空にしない形で最後に足す
  const listBody = Buffer.from(filesCsv(files, describeFile) + `${listPath},-,-,この版で追加,${describeFile(listPath)}\n`);
  await put(listPath, listBody, "added");
  const zip = await out.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 }, platform: "UNIX" });
  const dir = path.join(OUT, c.subjectId);
  fs.mkdirSync(dir, { recursive: true });
  const name = `${c.subjectId.toLowerCase()}-${revision}.zip`;
  fs.writeFileSync(path.join(dir, name), zip);
  const rel = path.relative(BASE, path.join(dir, name));
  return { zip, candidate: { subjectId: c.subjectId, candidateVersion: revision, baseVersion: c.baseVersion, zip: { path: rel, sha256: sha(zip), bytes: zip.length }, files, required: c.required, workbooks: c.workbooks } };
}

/** ZIP 内に 1 段のフォルダ (例 P-14/) がある版は、追加物も同じフォルダに入れる */
function prefixOf(z: JSZip): string {
  const tops = new Set(Object.keys(z.files).map((n) => n.split("/")[0]));
  const onlyDir = tops.size === 1 && Object.values(z.files).some((f) => f.name.includes("/"));
  return onlyDir ? `${[...tops][0]}/` : "";
}

function readme(lines: string[]): Buffer { return Buffer.from(`${lines.join("\n")}\n`); }

async function packRevision(id: string): Promise<{ candidate: DeliveryCandidate; zip: Buffer; base: Buffer; extra: Record<string, unknown> }> {
  const sold = soldArchive(id);
  const baseZip = await JSZip.loadAsync(sold.bytes);
  const pre = prefixOf(baseZip);
  const added: Added[] = [];
  const workbooks: Record<string, number> = {};
  const title = landings(id).displayTitle ?? id;
  const includes: string[] = [];
  if (id === "P-11") {
    const dir = path.join(BASE, ".local/data-packs/_prototypes/P-11");
    proto("P-11");
    added.push({ path: `${pre}templates/pref-tile-sample.svg`, bytes: fs.readFileSync(path.join(dir, "pref-tile-sample.svg")) });
    added.push({ path: `${pre}templates/figure-guide.md`, bytes: fs.readFileSync(path.join(dir, "guide.md")) });
    includes.push("templates/pref-tile-sample.svg (県別タイル図の編集用 SVG。PowerPoint で図形に変換して県ごとに色を変えられる)", "templates/figure-guide.md (貼り方と編集の手順)");
  } else {
    const p = proto(id);
    added.push({ path: `${pre}templates/comparison-template.xlsx`, bytes: p.bytes });
    workbooks[`${pre}templates/comparison-template.xlsx`] = chartsOf(p.entry);
    includes.push("templates/comparison-template.xlsx (地域比較テンプレート。黄色いセルで地域を選ぶと、表・指標ごとのグラフ・出典が変わる)");
  }
  if (id === "MUNI-MANUFACTURING") {
    const dir = path.join(BASE, ".local/data-packs/_prototypes/DC-08");
    const dc08 = protos.get("DC-08");
    if (!dc08?.passed || dc08.dataMode !== "real" || sha(fs.readFileSync(path.join(dir, "join-table.csv"))) !== dc08.sha256) throw new Error("DC-08 の試作が合格品でないか、実体が索引と違う");
    // 販売中の版は境界 (国勢調査 2020 の自治体単位・政令市は市で 1 つ・東京都特別区部は 13100 で 1 つ) を同梱している。
    // DC-08 の結合表 (N03 の区単位向け) を、同梱の境界のコードに合わせて作り直す。
    const boundaryEntry = baseZip.file(/municipalities_r2census_boundary\.geojson$/)[0];
    if (!boundaryEntry) throw new Error("MUNI: 同梱の境界が無い");
    const features = (JSON.parse(await boundaryEntry.async("string")) as { features: { properties: { code: string; pref: string; name: string } }[] }).features;
    const rows = fs.readFileSync(path.join(dir, "join-table.csv"), "utf8").replace(/^\uFEFF/, "").trim().split("\n").slice(1).map((l) => l.split(","));
    // 値の無い行は「秘匿」「欠測」と書かれている。数に変換せず、理由として結合表へ渡す
    const NO_VALUE = ["秘匿", "欠測"];
    const val = new Map(rows.map((r) => [r[0], NO_VALUE.includes(r[2]) ? null : Number(r[2])]));
    if ([...val.values()].some((v) => v !== null && !Number.isFinite(v))) throw new Error("MUNI: 結合表に数でも秘匿・欠測でもない値がある");
    const reason = new Map(rows.map((r) => [r[0], r[2]]));
    const wards = rows.filter((r) => /^131(0[1-9]|1\d|2[0-3])$/.test(r[0]));
    if (wards.length !== 23) throw new Error(`MUNI: 特別区が ${wards.length} 件 (期待 23)`);
    const featureCodes = new Set(features.map((f) => f.properties.code));
    const out: string[][] = [["地域コード", "地域名", "製造品出荷額等_2023_百万円", "結合", "規則"]];
    let direct = 0, merged = 0, none = 0;
    for (const f of features) {
      const { code, pref, name } = f.properties;
      if (code === "13100") {
        const vs = wards.map((r) => val.get(r[0]));
        const ok = vs.every((v) => typeof v === "number" && Number.isFinite(v));
        out.push([code, `${pref} ${name}`, ok ? String((vs as number[]).reduce((a, b) => a + b, 0)) : "", ok ? "結合" : "値なし", ok ? "特別区 23 区の合計 (境界が特別区部で 1 つのため)" : "特別区に欠測があり合計しない"]);
        merged++;
      } else if (val.get(code) != null) { out.push([code, `${pref} ${name}`, String(val.get(code)), "結合", "地域コードが一致"]); direct++; }
      else { out.push([code, `${pref} ${name}`, "", "値なし", reason.get(code) === "秘匿" ? "数値が秘匿されている (元データの記号 X)" : "2023 年の値が無い"]); none++; }
    }
    const unused = rows.filter((r) => !featureCodes.has(r[0]) && !wards.includes(r) && !NO_VALUE.includes(r[2]));
    if (unused.length) throw new Error(`MUNI: 境界に無い値の行 ${unused.length} 件: ${unused.slice(0, 3).map((r) => r[0]).join(",")}`);
    added.push({ path: `${pre}gis/join-table.csv`, bytes: Buffer.from(csv(out)) });
    added.push({ path: `${pre}gis/join-guide.md`, bytes: readme([
      "# 同梱の境界と CSV の結合手順 (QGIS)", "",
      "- 境界: 同梱の municipalities_r2census_boundary.geojson (令和 2 年国勢調査の境界を自治体単位にしたもの。出典と時点は README.md の「境界データ」)",
      "- 値: 製造品出荷額等 (2023 年・百万円)。2024 年経済構造実態調査 地域編 (e-Stat statsDataId 0004035178)", "",
      "1. QGIS で geojson を読み込む。属性 code (地域コード) は文字列のまま使う。数値に変換すると先頭のゼロが落ちて北海道〜茨城県が結合できない。",
      "2. join-table.csv を「区切りテキスト」で読み込み、地域コードの列の型を文字列にする。",
      "3. レイヤのプロパティ → 結合 で、境界の code と CSV の地域コードを結ぶ。政令指定都市は境界が市で 1 つなので、そのまま結合できる (値は区の合計)。",
      "4. 東京都特別区部は境界が 1 つ (13100) なので、表の 13100 の行に 23 区の合計を入れてある。区ごとに塗るには区の境界が別に要る。",
      "5. 「値なし」の自治体は値の欄が空になっている。塗らずに斜線などで区別し、0 として塗らない。", "",
      `結合の集計: コード一致 ${direct}・特別区部のまとめ ${merged}・値なし (秘匿など) ${none} (境界 ${features.length} 件)`,
    ]) });
    includes.push(`gis/join-table.csv と gis/join-guide.md (同梱の境界に 2023 年の値を結合するための表と手順。境界 ${features.length} 件のうち値あり ${direct + merged})`);
    console.log(`  MUNI 結合: 一致 ${direct}・特別区部 ${merged}・値なし ${none}`);
  }
  const compositionNote = id === "MUNI-MANUFACTURING" ? ["- 業種構成のシートは、秘匿の業種を「その他・秘匿の業種」にまとめる。秘匿が 1 業種だけの市と、業種の内訳が公表されていない町村は比率を出さない。", "- 政令指定都市はテンプレートの中で区の値を合計している。区ごとの値は前の版の CSV (区の行) にある。"] : [];
  added.push({ path: `${pre}${id === "MUNI-MANUFACTURING" ? "templates/README-ja.md" : "README-ja.md"}`, bytes: readme([
    `# ${title} — 使い方と注意事項`, "",
    `この版 (${revision}) は、前の版 (${sold.version}) のファイルをそのまま収録し、次を追加したものです。`, "",
    ...includes.map((i) => `- ${i}`), "",
    "## 使い方", "",
    id === "MUNI-MANUFACTURING" ? "1. まず README.md で、出典・単位 (百万円)・政令指定都市と区の扱いを確かめる。" : "1. まず SOURCES.csv で、使う指標の年・単位・地域の対象 (県全体か、県庁所在市か) を確かめる。",
    "2. 地域比較テンプレートは「比較」シートの黄色いセルで地域を選ぶ。一覧にない名前は入力規則で止まる。",
    "3. 表とグラフは選んだ地域に合わせて変わる。「出典」シートの年・単位を資料の注記に写す。",
    "", "## 注意事項", "",
    "- 欠測・秘匿は 0 に置き換えず「欠測」「秘匿」と表示する。グラフには描かない。",
    "- 年の違う指標を組み合わせた値 (比や積) は作らない。順位は望ましさや因果を示さない。",
    "- 基準年固定で自動更新はない。国・府省・自治体や e-Stat の公認・推奨ではない。",
    ...compositionNote,
    "- 利用条件は LICENSE-ja.txt に従う。",
  ]) });
  added.push({ path: `${pre}CHANGELOG-ja.md`, bytes: readme([
    "# 変更履歴", "",
    `## ${revision} (${TODAY} 作成・販売前の候補)`, "",
    `- 前の版 ${sold.version} のファイルは同じバイトのまま収録 (変更なし)。`,
    ...includes.map((i) => `- 追加: ${i}`),
    `- 追加: ${id === "MUNI-MANUFACTURING" ? "templates/README-ja.md" : "README-ja.md"} (使い方と注意事項)・FILES.csv (収録一覧)・この変更履歴`,
    "- 既に購入した人への影響: 既存のファイルの中身は変わらない。追加分だけの違い。", "",
    `## ${sold.version}`, "", "- 販売中の版 (この版の元)。",
  ]) });
  added.push({ path: `${pre}FILES.csv`, bytes: Buffer.alloc(0) });
  const required = ["LICENSE-ja.txt", "CHANGELOG-ja.md", "FILES.csv", ...(id === "MUNI-MANUFACTURING" ? ["README.md", "templates/README-ja.md"] : ["data.csv", "SOURCES.csv", "README-ja.md"])].map((r) => `${pre}${r}`);
  if (id === "MUNI-MANUFACTURING") required.splice(0, 1); // MUNI の前の版は LICENSE を README に含む
  const { candidate, zip } = await pack({ subjectId: id, baseVersion: sold.version, baseZip, added, required, workbooks });
  return { candidate, zip, base: sold.bytes, extra: { restore: { bucket: "stats47-private", key: sold.key, sha256: sold.sha256 }, title } };
}

const PREF = PREFECTURES.map((p) => ({ code: p.code5, name: p.name }));
async function packCross(id: string, name: string): Promise<{ candidate: DeliveryCandidate; zip: Buffer; extra: Record<string, unknown> }> {
  const p = proto(id);
  const lineage = p.entry.lineage ?? [];
  if (lineage.length !== 2) throw new Error(`${id}: 構成元が 2 つでない`);
  const ds = lineage.map((l) => JSON.parse(fs.readFileSync(path.join(ROOT, datasetDir("products.pack-datasets"), `${l.metricKey}.json`), "utf8")) as { indicator: string; unit: string; year: string; isSample: boolean; source: Record<string, string>; values: { code: string; value: number | null }[] });
  if (ds.some((d) => d.isSample !== false)) throw new Error(`${id}: 構成元の dataset が実データでない`);
  const byCode = ds.map((d) => new Map(d.values.map((v) => [v.code, v.value])));
  const license = (await JSZip.loadAsync(soldArchive(lineage[0].productId).bytes)).file(/LICENSE-ja\.txt$/)[0];
  const added: Added[] = [
    { path: "comparison-template.xlsx", bytes: p.bytes },
    { path: "data.csv", bytes: Buffer.from(csv([["地域コード", "地域", ...ds.map((d) => `${d.indicator} (${d.year}年・${d.unit})`)], ...PREF.map((a) => [a.code, a.name, ...byCode.map((m) => { const v = m.get(a.code); return v === null || v === undefined ? "" : String(v); })])])) },
    { path: "SOURCES.csv", bytes: Buffer.from(csv([["指標", "調査名", "表名", "statsDataId", "URL", "年", "取得日", "単位", "加工", "注意事項"], ...ds.map((d) => [d.indicator, d.source.surveyName, d.source.tableName ?? "", d.source.statsDataId ?? "", d.source.url ?? "", d.year, d.source.retrievedAt ?? "", d.unit, d.source.transform ?? "", d.source.notes ?? ""])])) },
    { path: "LINEAGE.csv", bytes: Buffer.from(csv([["列", "構成元の商品", "構成元の版", "指標キー", "年", "出典"], ...lineage.map((l) => [l.column, l.productId, l.version, l.metricKey, l.year, l.source])])) },
    { path: "LICENSE-ja.txt", bytes: await license.async("nodebuffer") },
    { path: "README-ja.md", bytes: readme([
      `# ${name} — 使い方と注意事項 (候補 ${id})`, "",
      `${lineage.map((l) => `${l.productId} の「${l.column}」(${l.year}年)`).join(" と ")} を、同じ 47 都道府県の並びで比べるための資料です。`, "",
      "## 収録", "", "- comparison-template.xlsx: 地域を 3 つ選ぶと、2 つの指標の表と別々のグラフ・出典が変わる", "- data.csv: 47 都道府県の 2 指標の値 (UTF-8・BOM 付き)", "- SOURCES.csv: 出典・年・単位・加工", "- LINEAGE.csv: 列ごとの構成元の商品と版", "- LICENSE-ja.txt: 利用条件", "",
      "## 注意事項", "", "- 2 つの指標は年が違うことがある。掛け合わせた値・比は作らない。", "- 欠測は空欄で、0 ではない。順位は望ましさや因果を示さない。", "- 構成元の商品の全指標は含まない。全指標が要るときは構成元の商品を使う。", "- 基準年固定で自動更新はない。国・府省・自治体や e-Stat の公認・推奨ではない。",
    ]) },
    { path: "CHANGELOG-ja.md", bytes: readme(["# 変更履歴", "", `## ${revision} (${TODAY} 作成・販売前の候補)`, "", `- 初版の候補。構成元: ${lineage.map((l) => `${l.productId} ${l.version}`).join("・")}`]) },
    { path: "FILES.csv", bytes: Buffer.alloc(0) },
  ];
  const { candidate, zip } = await pack({ subjectId: id, baseVersion: null, baseZip: null, added, required: ["comparison-template.xlsx", "data.csv", "SOURCES.csv", "LINEAGE.csv", "LICENSE-ja.txt", "README-ja.md", "CHANGELOG-ja.md", "FILES.csv"], workbooks: { "comparison-template.xlsx": chartsOf(p.entry) } });
  return { candidate, zip, extra: { lineage: lineage.map((l) => ({ productId: l.productId, version: l.version, metricKey: l.metricKey, year: l.year })), title: name } };
}

/**
 * 実機確認の手順書 (DEVICE-CHECK.md) を台帳の候補から作る。手順は試作の READINESS.md (候補に入れた Excel と同じバイト) から写す。
 * 結果は data/products/delivery-device-checks.json に 1 候補 × 1 環境で書く (ZIP の SHA で結ぶ)。
 */
function writeDeviceChecklist() {
  const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("products.delivery-candidates")), "utf8")) as { revision: string; candidates: (DeliveryCandidate & { kind: string; title?: string })[] };
  const dir = path.join(PACKS, "_candidates", ledger.revision);
  const envName: Record<string, string> = { "excel-win": "Excel 365 (Windows)", "excel-mac": "Excel 365 (Mac)", powerpoint: "PowerPoint 365", qgis: "QGIS" };
  const envs = (c: DeliveryCandidate) => {
    const added = c.files.filter((f) => f.origin === "added").map((f) => f.path);
    return [...(added.some((p) => p.endsWith(".xlsx")) ? ["excel-win", "excel-mac"] : []), ...(added.some((p) => p.endsWith(".svg")) ? ["powerpoint"] : []), ...(added.some((p) => /(^|\/)gis\//.test(p)) ? ["qgis"] : [])];
  };
  const steps = (id: string) => {
    const f = path.join(PACKS, "_prototypes", id, "READINESS.md");
    if (!fs.existsSync(f)) return ["(試作の READINESS.md が無い)"];
    const t = fs.readFileSync(f, "utf8");
    const m = t.match(/手順 \(最短 5 分\):\n\n([\s\S]*?)\n\n## /);
    if (m) return m[1].split("\n");
    const table = t.match(/## 実機確認[^\n]*\n\n([\s\S]*?)\n\n## /);
    return table ? table[1].split("\n") : ["(手順を読み取れない)"];
  };
  const { exclusions = [] } = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("products.delivery-device-checks")), "utf8")) as { exclusions?: { subjectId: string; reason: string }[] };
  const excludedIds = new Set(exclusions.map((x) => x.subjectId));
  const targets = ledger.candidates.filter((c) => !excludedIds.has(c.subjectId));
  const lines = [
    `# 実機確認の手順 (${ledger.revision})`, "",
    "販売添付を差し替える前に、候補の ZIP を各環境で開いて確かめる。Mac (この環境) には Excel・PowerPoint が無いので、確認できる PC で行う (QGIS は Mac にある)。",
    "",
    "## 進め方", "",
    "1. 下の表の ZIP を、確認する PC にコピーして展開する (ファイルは非公開。共有ドライブや公開の場所に置かない)。",
    "2. 商品ごとの手順に沿って開き、期待値どおりかを見る。Excel は Windows と Mac の両方、P-11 は PowerPoint で見る。",
    `3. 結果を \`${datasetPath("products.delivery-device-checks")}\` の checks に 1 環境 1 行で足す (下の書き方)。会話で結果を伝えれば Claude が書く。`,
    "4. 管理画面 /product/ledger#sales-stages で、その商品の納品候補の「実機確認済み」が済になる。ZIP を作り直すと SHA が変わり、確認はやり直しになる。",
    "",
    "## 対象", "",
    "| 候補 | ZIP | SHA-256 (先頭 12 桁) | 確認する環境 |",
    "|---|---|---|---|",
    ...targets.map((c) => `| ${c.subjectId} | ${path.basename(c.zip.path)} | ${c.zip.sha256.slice(0, 12)} | ${envs(c).map((e) => envName[e]).join("・")} |`),
    "",
    ...(exclusions.length ? ["## 確認しなくてよい候補", "", ...exclusions.map((x) => `- ${x.subjectId}: ${x.reason}`), ""] : []),
    "## 記録の書き方", "",
    "```json",
    `{ "subjectId": "P-01", "zipSha256": "<表の ZIP の SHA-256 全桁>", "environment": "excel-win", "result": "pass", "checkedOn": "YYYY-MM-DD", "checkedBy": "owner", "version": "Microsoft 365 バージョン …", "notes": "" }`,
    "```", "",
    "environment は excel-win / excel-mac / powerpoint / qgis。期待と違ったら result を fail にし、notes に何が違ったかを書く。", "",
    "## 商品ごとの手順", "",
  ];
  for (const c of targets) {
    lines.push(`### ${c.subjectId}${c.title ? ` ${c.title}` : ""}`, "", `- ZIP: \`${path.basename(c.zip.path)}\` (SHA-256 \`${c.zip.sha256}\`)`);
    const xlsx = c.files.find((f) => f.origin === "added" && f.path.endsWith(".xlsx"));
    if (xlsx) lines.push(`- 開くファイル: \`${xlsx.path}\``);
    const guide = c.files.find((f) => f.origin === "added" && /figure-guide\.md$/.test(f.path));
    lines.push("", ...steps(c.subjectId).map((l) => (guide ? l.replace(/guide\.md/g, guide.path) : l)));
    if (c.subjectId === "MUNI-MANUFACTURING") lines.push("", "QGIS: ZIP の `gis/join-guide.md` の手順 1〜5 で、同梱の境界 (municipalities_r2census_boundary.geojson) に `gis/join-table.csv` を結合する。期待は「結合」1,719 件・値なし 0 件で、東京都特別区部 (13100) が 1 つの形として塗られること。");
    lines.push("");
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "DEVICE-CHECK.md"), `${lines.join("\n")}\n`);
  console.log(`手順書: ${path.relative(BASE, path.join(dir, "DEVICE-CHECK.md"))}`);
}

async function main() {
  if (CHECKLIST_ONLY) { writeDeviceChecklist(); return; }
  fs.mkdirSync(OUT, { recursive: true });
  const revisionTargets = [...Object.keys(deliveries), "MUNI-MANUFACTURING"].sort();
  const crossTargets: [string, string][] = [["DC-03", "出店候補県の比較"], ["DC-04", "工場立地の下調べ"], ["DC-05", "高齢者施設の地域比較"], ["DC-06", "県勢の現況比較"]];
  const rows: Record<string, unknown>[] = [];
  for (const id of revisionTargets) {
    if (only && !only.has(id)) continue;
    const r = await packRevision(id);
    const v = await verifyDeliveryCandidate(fs.readFileSync(path.join(BASE, r.candidate.zip.path)), r.candidate, r.base);
    const included = id === "P-03" ? ["DC-02"] : id === "MUNI-MANUFACTURING" ? ["DC-01", "DC-08"] : [];
    rows.push({ ...r.candidate, kind: "revision", bundles: included, ...r.extra, checks: v.checks, failures: v.failures, passed: v.failures.length === 0,
      buyerImpact: "前の版のファイルは同じバイト。追加のみで、既存の購入者が持つファイルとの食い違いは無い", status: "candidate" });
    console.log(`${v.failures.length ? "✗" : "✓"} ${id} ${r.candidate.files.length} ファイル (追加 ${r.candidate.files.filter((f) => f.origin === "added").length}) 検査 ${v.checks} 件${v.failures.length ? ` ${v.failures.slice(0, 3).join(" / ")}` : ""}`);
  }
  for (const [id, name] of crossTargets) {
    if (only && !only.has(id)) continue;
    const r = await packCross(id, name);
    const v = await verifyDeliveryCandidate(fs.readFileSync(path.join(BASE, r.candidate.zip.path)), r.candidate);
    rows.push({ ...r.candidate, kind: "cross-new", bundles: [], ...r.extra, checks: v.checks, failures: v.failures, passed: v.failures.length === 0,
      buyerImpact: "新しい商品の候補。既存の購入者への影響は無い", status: "candidate" });
    console.log(`${v.failures.length ? "✗" : "✓"} ${id} ${r.candidate.files.length} ファイル 検査 ${v.checks} 件${v.failures.length ? ` ${v.failures.slice(0, 3).join(" / ")}` : ""}`);
  }
  const report = { schemaVersion: 1, revision, generatedAt: new Date().toISOString(), prototypesGeneratedAt: protoIndex.generatedAt, candidates: rows };
  fs.writeFileSync(path.join(OUT, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  if (!only) {
    // git の証跡: 有料の中身は書かず、ファイル名・容量・SHA・検査結果だけを残す
    const ledger = { description: "販売用の納品候補 ZIP の検査記録。build-data-pack-deliveries.ts が ZIP を展開して読み直して書く。実体は .local/data-packs/_candidates/<revision>/ (非公開)。手で書かない", ...report };
    fs.writeFileSync(path.join(ROOT, datasetPath("products.delivery-candidates")), `${JSON.stringify(ledger, null, 2)}\n`);
  }
  if (!only) { writeRevisionDrafts(rows); writeDeviceChecklist(); }
  if (rows.some((r) => !r.passed)) process.exitCode = 1;
}

/**
 * 販売文の差分原稿 (PHASE 16)。既存の LP・note 原稿 (販売中の版を説明) は変えず、改訂候補で増える物だけを
 * .local/product-portfolio/drafts/<ID>/revision.md に書く。中身は候補の収録一覧から作り、手で数字を書かない。
 * verify-data-pack-rollout.mjs --only drafts が候補の版・追加ファイルとの一致を検査する。
 */
function writeRevisionDrafts(rows: Record<string, unknown>[]) {
  for (const r of rows.filter((x) => x.kind === "revision" && x.passed)) {
    const c = r as unknown as DeliveryCandidate & { title: string };
    const added = c.files.filter((f) => f.origin === "added");
    const body = [
      `# 改訂版の販売文 (差分): ${c.title} (${c.subjectId})`, "",
      "> **非公開原稿・未承認・配信禁止。** 販売添付の差し替えと本文の更新は運営者の承認後に行う。承認までは販売中の版の説明 (lp.md・note.md) のまま。", "",
      `- 対象の候補版: ${c.candidateVersion}`,
      `- 元の販売版: ${c.baseVersion} (ファイルはバイト単位で同じまま収録)`, "",
      "## 収録内容に足す行", "",
      ...added.map((f) => `- \`${f.path}\`: ${describeFile(f.path)}`), "",
      "## 本文に足す説明 (案)", "",
      `この版では、販売中の版 (${c.baseVersion}) の中身はそのままに、${added.some((f) => f.path.endsWith("comparison-template.xlsx")) ? "地域を選ぶと表とグラフが変わる地域比較の Excel テンプレート" : "図の編集用の素材"}と、使い方・収録一覧・変更履歴を追加しました。既に購入した方が持っているファイルの中身は変わりません。`, "",
      "## 承認前に確かめること", "",
      "- Excel 365 (Windows / Mac)・PowerPoint・QGIS での実機確認 (READINESS.md の手順)",
      "- note の添付を差し替えた後、購入者の画面から ZIP を受け取り、SHA-256 が候補版と一致すること",
    ].join("\n");
    const dir = path.join(BASE, ".local/product-portfolio/drafts", c.subjectId);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "revision.md"), `${body}\n`);
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
