/**
 * データパック全商品の非公開試作 (地域比較 Excel / 図版の編集見本) を作り、再読込・検算して証跡の索引を書く。
 * DATA-PACK-ROLLOUT-01 PHASE 3。販売添付・公開物は変更しない。出力は .local/data-packs/_prototypes/ (git 外)。
 *
 *   npx tsx .claude/scripts/products/build-data-pack-prototypes.ts [--only P-03,MUNI-MANUFACTURING]
 *   node .claude/scripts/products/verify-data-pack-rollout.mjs --only prototypes   # 索引を証跡へ反映
 *
 * 入力: 商品設計 (products.pack-designs) の template.metricKeys と、git の pack datasets。
 * 手元に無い指標は架空の値で列を作り、シート・索引の両方に「架空」と書く (dataMode: mixed)。
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { PREFECTURES } from "../../../packages/product-factory/src/data/prefectures";
import { buildComparisonWorkbook, type CellValue, type CompareMetric, type ComparisonSpec } from "../../../packages/product-factory/src/generators/comparison-workbook";
import { verifyComparisonWorkbook } from "../../../packages/product-factory/src/generators/workbook-verify";

const ROOT = path.resolve(__dirname, "../../..");
const { values: args } = parseArgs({ options: { only: { type: "string" }, "local-root": { type: "string" } } });
const commonDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim();
const LOCAL_ROOT = args["local-root"] ? path.resolve(args["local-root"]) : path.dirname(commonDir);
const OUT_REL = ".local/data-packs/_prototypes";
const OUT = path.join(LOCAL_ROOT, OUT_REL);
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const COMMON_UNVERIFIED = [
  "Excel 365 (Windows / Mac) 実機での再計算・グラフ描画・入力規則の操作",
  "印刷プレビュー (A4 横・1 ページ幅) の実機確認",
  "2 人目が使い方シートだけで同じ表を作れるかと所要時間",
];

interface Dataset { key: string; indicator: string; unit: string; year: string; source: { surveyName: string; tableName?: string }; values: { code: string; value: number | null }[] }
const datasetFile = (key: string) => path.join(ROOT, datasetDir("products.pack-datasets"), `${key}.json`);
function loadDataset(key: string): Dataset | null {
  const p = datasetFile(key);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

/** 架空の値 (決定的)。実データと誤読されないよう列名・出典に「架空」を付ける */
function fictitious(key: string, codes: readonly string[], [lo, hi]: [number, number], digits: number): Record<string, CellValue> {
  return Object.fromEntries(codes.map((c) => {
    const h = parseInt(sha(`${key}:${c}`).slice(0, 8), 16) / 0xffffffff;
    return [c, Number((lo + (hi - lo) * h).toFixed(digits))];
  }));
}
/** 手元に無い指標の架空列の範囲と表示名 (設計の chartTitles に合わせる) */
const FICTITIOUS: Record<string, { label: string; unit: string; range: [number, number]; digits: number }> = {
  "room-utilization-rate": { label: "客室稼働率", unit: "%", range: [40, 80], digits: 1 },
  "ratio-65-plus": { label: "65歳以上人口割合", unit: "%", range: [23, 39], digits: 1 },
  "scheduled-salary-male": { label: "所定内給与額(男)", unit: "千円", range: [280, 420], digits: 1 },
  "beef-consumption-quantity": { label: "牛肉消費量", unit: "g", range: [3000, 10000], digits: 0 },
};

const PREF_AREAS = PREFECTURES.map((p) => ({ code: p.code5, name: p.name }));
const PREF_CODES = PREF_AREAS.map((a) => a.code);
const codeOf = (name: string) => PREF_AREAS.find((a) => a.name === name)!.code;

function metricFrom(key: string): { metric: CompareMetric; real: boolean } {
  const ds = loadDataset(key);
  if (ds) {
    const values: Record<string, CellValue> = Object.fromEntries(PREF_CODES.map((c) => [c, null]));
    for (const v of ds.values) values[v.code] = v.value;
    return { real: true, metric: { key, label: ds.indicator, unit: ds.unit, year: ds.year, source: `${ds.source.surveyName}${ds.source.tableName ? ` ${ds.source.tableName}` : ""}`, mode: "real", values } };
  }
  const f = FICTITIOUS[key];
  if (!f) throw new Error(`手元に無い指標で架空の範囲も未定義: ${key}`);
  return { real: false, metric: { key, label: f.label, unit: f.unit, year: "架空", source: "架空 (動作確認用・販売版の値ではない)", mode: "fictitious", values: fictitious(key, PREF_CODES, f.range, f.digits) } };
}

/** 商品ごとの既定の 3 地域と、検算に使う別の選び方 (重複・一覧に無い名前を含む) */
const SELECTION: Record<string, string[]> = {
  "P-03": ["北海道", "京都府", "沖縄県"],
  "P-14": ["大阪府", "京都府", "奈良県"],
  "P-09": ["愛知県", "静岡県", "三重県"],
  "P-08": ["東京都", "大阪府", "福岡県"],
  "P-04": ["秋田県", "山形県", "新潟県"],
};
const ALT = [["鳥取県", "島根県", "岡山県"], ["沖縄県", "沖縄県", "存在しない県"]];

interface IndexEntry { subjectId: string; kind: string; dataMode: "real" | "mixed" | "fictitious"; passed: boolean; checks: number; failures: string[]; unverified: string[]; output: string; sha256: string; command: string; lineage?: unknown }
const COMMAND = "npx tsx .claude/scripts/products/build-data-pack-prototypes.ts";

async function writeWorkbook(spec: ComparisonSpec, alts: string[][], dataMode: IndexEntry["dataMode"], unverified: string[]): Promise<IndexEntry> {
  const { buffer } = await buildComparisonWorkbook(spec);
  const rel = `${OUT_REL}/${spec.subjectId}/${spec.subjectId}-comparison.xlsx`;
  fs.mkdirSync(path.dirname(path.join(LOCAL_ROOT, rel)), { recursive: true });
  fs.writeFileSync(path.join(LOCAL_ROOT, rel), buffer);
  // 書き出したファイルを読み直して検算する (メモリ上の生成物ではなく保存物を検査する)
  const saved = fs.readFileSync(path.join(LOCAL_ROOT, rel));
  const r = await verifyComparisonWorkbook(saved, spec, alts);
  return { subjectId: spec.subjectId, kind: "excel-comparison", dataMode, passed: r.failures.length === 0, checks: r.checks, failures: r.failures, unverified, output: rel, sha256: sha(saved), command: `${COMMAND} --only ${spec.subjectId}`, ...(spec.lineage ? { lineage: spec.lineage } : {}) };
}

async function prefectureProduct(design: { productId: string; template: { metricKeys: string[]; chartTitles: string[] } }): Promise<IndexEntry> {
  const id = design.productId;
  const built = design.template.metricKeys.map(metricFrom);
  const metrics = built.map((b) => b.metric);
  const fict = built.filter((b) => !b.real).map((b) => b.metric.label);
  const titleYears = design.template.chartTitles.map((t, i) => ({ t, year: metrics[i]?.year }));
  const yearGaps = titleYears.filter(({ t, year }) => year && year !== "架空" && !t.includes(year)).map(({ t, year }) => `設計の図題「${t}」と git の値の年 (${year}) が違う。試作は値の年で表示`);
  const names = SELECTION[id] ?? ["東京都", "大阪府", "愛知県"];
  const spec: ComparisonSpec = {
    title: `${id} 地域比較テンプレート (非公開試作)`,
    subjectId: id,
    areaUnit: "prefecture",
    areas: PREF_AREAS,
    metrics,
    selection: names.map(codeOf),
    notes: [
      ...(id === "P-03" ? ["延べ宿泊者数は人泊 (泊数の合計) で、実人数ではない", "客室稼働率と延べ宿泊者数は単位が違うため、別々のグラフで見る"] : []),
      ...(id === "P-14" ? ["県全域ではなく都道府県庁所在市 (東京都は区部) の二人以上世帯の値"] : []),
      ...fict.map((l) => `「${l}」の列は手元に販売版の値が無いため架空の値。販売版では差し替える`),
      "欠測は「欠測」、秘匿は「秘匿」と表示し、グラフでは 0 として描かない",
    ],
    usage: ["「比較」シートの黄色いセル (A5〜A7) で都道府県を一覧から選ぶ", "表とグラフは選んだ県に合わせて変わる", "出典シートの年・単位を資料の注記に写す"],
  };
  return writeWorkbook(spec, ALT, fict.length ? "mixed" : "real", [...COMMON_UNVERIFIED, ...fict.map((l) => `${l} は架空の値で検算 (販売版の値での検算は未実施)`), ...yearGaps]);
}

async function municipality(): Promise<IndexEntry> {
  const input = path.join(LOCAL_ROOT, ".local/data-packs/MUNI-MANUFACTURING/analysis-20261113/inputs/municipal-manufacturing.json");
  const m = JSON.parse(fs.readFileSync(input, "utf8"));
  const rows = m.rows.filter((r: { year: number }) => r.year === 2023);
  const areas = rows.map((r: { areaCode: string; areaName: string }) => ({ code: r.areaCode, name: r.areaName }));
  const totals: Record<string, CellValue> = Object.fromEntries(rows.map((r: { areaCode: string; value: number | null; missingReason?: string }) => [r.areaCode, r.value === null ? (r.missingReason === "X" ? "suppressed" : null) : r.value]));
  const pick = (name: string) => areas.find((a: { name: string }) => a.name === name)!.code;
  const selection = ["愛知県 豊田市", "静岡県 浜松市", "神奈川県 横浜市"].map(pick);
  const categories = [{ key: "transport", label: "輸送用機械" }, { key: "electronics", label: "電子部品" }, { key: "food", label: "食料品" }, { key: "chemical", label: "化学" }];
  const shares = [0.4, 0.15, 0.12, 0.08];
  // 業種の内訳は手元に無いので架空。分母は実データの公表総額。秘匿の業種がある市は比率を出さない例を 1 市入れる
  const sample = [...selection, pick("静岡県 静岡市"), pick("北海道 札幌市")];
  const values = Object.fromEntries(sample.map((code, i) => {
    const total = totals[code];
    const v = Object.fromEntries(categories.map((c, j) => [c.key, typeof total === "number" ? Math.round(total * shares[j] * (0.7 + 0.15 * ((i + j) % 4))) : null] as [string, CellValue]));
    if (i === 1) v.electronics = "suppressed";
    return [code, v];
  }));
  const spec: ComparisonSpec = {
    title: "MUNI-MANUFACTURING 市区町村の製造業比較 (非公開試作)",
    subjectId: "MUNI-MANUFACTURING",
    areaUnit: "municipality",
    areas,
    metrics: [{ key: "manufacturing-shipment-amount", label: "製造品出荷額等", unit: "百万円", year: "2023", source: `${m.source.label} ${m.source.title} (statsDataId ${m.source.statsDataId})`, mode: "real", values: totals }],
    composition: { label: "業種構成", unit: "百万円", year: "架空 (分母は2023年の公表総額)", source: "架空 (動作確認用。販売版は工業統計・経済構造実態調査の業種別値に差し替える)", mode: "fictitious", totals, categories, values },
    selection,
    notes: ["出荷総額は 2023 年の実データ。業種構成は架空の値で、総額と期間をそろえていない", "秘匿 (X) の市は「秘匿」と表示し、差し引きで値を復元しない", "業種に秘匿がある市は構成比を出さず、理由を表示する"],
    usage: ["「比較」シートの黄色いセルで「県名 市名」を一覧から選ぶ", "構成シートは同じ 3 市の業種構成を公表総額に対する割合で示す"],
  };
  return writeWorkbook(spec, [["静岡県 静岡市", "北海道 札幌市", "北海道 歌志内市"], ["愛知県 豊田市", "愛知県 豊田市", "存在しない市"]], "mixed", [...COMMON_UNVERIFIED, "業種構成は架空の値 (24 業種の実データは手元に無い)", "2022 年との比較は試作に含めていない"]);
}

/** P-11 は Excel が収録物に無いため、県別タイル図の編集用 SVG と貼り方の手順書を代わりに作る */
function figureGuide(): IndexEntry {
  const ds = loadDataset("total-population")!;
  const byCode = new Map(ds.values.map((v) => [v.code, v.value]));
  const sorted = [...ds.values].filter((v) => v.value !== null).map((v) => v.value as number).sort((a, b) => a - b);
  const cut = [1, 2, 3].map((k) => sorted[Math.floor((sorted.length * k) / 4)]);
  const bin = (v: number) => cut.filter((c) => v >= c).length;
  const fills = ["#deebf7", "#9ecae1", "#4292c6", "#08519c"];
  const tiles = PREFECTURES.map((p, i) => {
    const v = byCode.get(p.code5);
    const x = 20 + (i % 8) * 90, y = 70 + Math.floor(i / 8) * 60;
    const fill = v == null ? "#ffffff" : fills[bin(v)];
    return `<g id="pref-${p.code5}" data-value="${v ?? ""}"><rect x="${x}" y="${y}" width="84" height="54" fill="${fill}" stroke="#888"/><text x="${x + 42}" y="${y + 32}" font-size="12" text-anchor="middle">${p.name}</text></g>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="470" viewBox="0 0 760 470"><title>総人口 (${ds.year}年・人) 県別タイル図 編集見本</title><desc>出典: ${ds.source.surveyName}。4 段階の四分位で塗り分け。県の色は各 g 要素 (id=pref-地域コード) の rect の fill を書き換える</desc><text x="20" y="40" font-size="18">総人口 (${ds.year}年・人)</text>${tiles.join("")}<text x="20" y="460" font-size="11">出典: ${ds.source.surveyName} (${ds.year}年)。stats47 作成</text></svg>\n`;
  const guide = `# P-11 図版の貼り方と編集の手順 (非公開試作)\n\n1. 地図 PNG は PowerPoint の「挿入 → 画像」で貼る。縮小しても出典の行が読める幅 (スライド幅の 1/2 以上) にする。\n2. 編集用 SVG は「挿入 → 画像」で貼り、右クリック「図形に変換」で県ごとの図形になる。\n3. 県の色を変えるときは、SVG をテキストで開き \`id="pref-13000"\` の rect の \`fill\` を書き換える (見本: pref-tile-sample.svg)。\n4. 図ごとに基準年と出典を図の下に書く。例: 「出典: ${ds.source.surveyName} (${ds.year}年)。stats47 作成」\n5. 年の違う図を並べるときは、図題に年を入れて混同を防ぐ。\n`;
  const dir = path.join(OUT, "P-11");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "pref-tile-sample.svg"), svg);
  fs.writeFileSync(path.join(dir, "guide.md"), guide);
  // 検算: 47 県の id が一意、値と塗り段階の対応、欠測を 0 として塗らない、画像の埋め込みが無い、年と出典がある
  const saved = fs.readFileSync(path.join(dir, "pref-tile-sample.svg"), "utf8");
  const failures: string[] = [];
  let checks = 0;
  const ids = [...saved.matchAll(/<g id="pref-(\d{5})" data-value="([^"]*)"><rect [^>]*fill="([^"]+)"/g)];
  checks++; if (ids.length !== 47 || new Set(ids.map((m) => m[1])).size !== 47) failures.push(`県の要素が 47 件で一意でない (${ids.length})`);
  for (const [, code, val, fill] of ids) {
    checks++;
    const v = byCode.get(code);
    const want = v == null ? "#ffffff" : fills[bin(v)];
    if (fill !== want || String(v ?? "") !== val) failures.push(`${code} の塗りか値が入力と違う`);
  }
  checks++; if (/<image|base64/.test(saved)) failures.push("画像が埋め込まれている");
  checks++; if (!saved.includes(`${ds.year}年`) || !saved.includes(ds.source.surveyName)) failures.push("年か出典が無い");
  checks++; if (!guide.includes("pref-tile-sample.svg") || !guide.includes(ds.source.surveyName)) failures.push("手順書が見本と出典を指していない");
  const rel = `${OUT_REL}/P-11/pref-tile-sample.svg`;
  return { subjectId: "P-11", kind: "figure-guide", dataMode: "real", passed: failures.length === 0, checks, failures, unverified: ["PowerPoint 365 で SVG を図形に変換したときの県ごとの分割", "編集手順を 2 人目が再現できるかと所要時間"], output: rel, sha256: sha(saved), command: `${COMMAND} --only P-11` };
}

async function main() {
  const designs = readJson(datasetPath("products.pack-designs")).designs as { productId: string; template: { applicable: boolean; selection: string; metricKeys: string[]; chartTitles: string[] } }[];
  const only = args.only ? new Set(args.only.split(",")) : null;
  const indexPath = path.join(OUT, "index.json");
  const prev = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")).entries as IndexEntry[] : [];
  const entries = new Map(prev.map((e) => [e.subjectId, e]));
  for (const d of designs) {
    if (only && !only.has(d.productId)) continue;
    const entry = d.productId === "MUNI-MANUFACTURING" ? await municipality()
      : !d.template.applicable ? figureGuide()
      : await prefectureProduct(d);
    entries.set(entry.subjectId, entry);
    console.log(`${entry.passed ? "✓" : "✗"} ${entry.subjectId} ${entry.kind} ${entry.dataMode} 検算 ${entry.checks} 件${entry.failures.length ? ` 失敗: ${entry.failures.slice(0, 3).join(" / ")}` : ""}`);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(indexPath, `${JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), entries: [...entries.values()] }, null, 2)}\n`);
  if ([...entries.values()].some((e) => !e.passed)) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
