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
import { PREFECTURE_COUNT } from "@stats47/area";
import { codeOf as n03AreaCodeOf } from "@stats47/gis/ward-mode-topology";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { PREFECTURES } from "../../../packages/product-factory/src/data/prefectures";
import { buildComparisonWorkbook, type CellValue, type CompareMetric, type ComparisonSpec } from "../../../packages/product-factory/src/generators/comparison-workbook";
import { verifyComparisonWorkbook } from "../../../packages/product-factory/src/generators/workbook-verify";
import { importAreaCsv } from "../../../packages/product-factory/src/generators/csv-import";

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
  return { subjectId: spec.subjectId, kind: spec.lineage ? "cross-xlsx" : "comparison-xlsx", dataMode, passed: r.failures.length === 0, checks: r.checks, failures: r.failures, unverified, output: rel, sha256: sha(saved), command: `${COMMAND} --only ${spec.subjectId}`, ...(spec.lineage ? { lineage: spec.lineage } : {}) };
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
  checks++; if (ids.length !== PREFECTURE_COUNT || new Set(ids.map((m) => m[1])).size !== PREFECTURE_COUNT) failures.push(`県の要素が ${PREFECTURE_COUNT} 件で一意でない (${ids.length})`);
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
  return { subjectId: "P-11", kind: "alternative-figure", dataMode: "real", passed: failures.length === 0, checks, failures, unverified: ["PowerPoint 365 で SVG を図形に変換したときの県ごとの分割", "編集手順を 2 人目が再現できるかと所要時間"], output: rel, sha256: sha(saved), command: `${COMMAND} --only P-11` };
}

// ---- PHASE 4: 開発候補 (DC-xx) の試作 ----

/** 販売版の版 (固定納品の保管キーの版の部分) */
function deliveryVersion(productId: string): string {
  const ev = readJson(path.join(datasetDir("products.landing-evidence"), `${productId.toLowerCase()}.json`));
  return String(ev.sourceArchive.key).split("/")[3];
}

/** 既存商品の試作をそのまま同梱案の試作として使う (同じ生成物・同じ SHA) */
function reuse(id: string, from: IndexEntry | undefined, note: string): IndexEntry {
  if (!from) throw new Error(`${id} が使う試作が無い`);
  return { ...from, subjectId: id, unverified: [...from.unverified, note], command: `${from.command} (${id} は ${from.subjectId} の試作を使う)` };
}

/** 横断パック: 2 商品の指標を同じ都道府県の一覧に並べ、列ごとに構成元へ戻れる表を付ける */
async function cross(id: string, title: string, parts: { productId: string; metricKey: string }[], notes: string[], alts: string[][], defaults: string[]): Promise<IndexEntry> {
  const metrics = parts.map((p) => {
    const m = metricFrom(p.metricKey);
    if (!m.real) throw new Error(`${id}: ${p.metricKey} が git の pack datasets に無い (横断は実データだけで作る)`);
    return m.metric;
  });
  const lineage = parts.map((p, i) => ({ column: metrics[i].label, productId: p.productId, version: deliveryVersion(p.productId), metricKey: p.metricKey, year: metrics[i].year, areaUnit: "prefecture" as const, source: metrics[i].source }));
  const years = new Set(metrics.map((m) => m.year));
  const spec: ComparisonSpec = {
    title: `${id} ${title} (横断・非公開試作)`,
    subjectId: id,
    areaUnit: "prefecture",
    areas: PREF_AREAS,
    metrics,
    selection: defaults.map(codeOf),
    notes: [...(years.size > 1 ? [`指標の年が違う (${metrics.map((m) => `${m.label} ${m.year}年`).join("・")})。同じ年の値として読まない`] : []), ...notes, "構成元シートで列ごとに元の商品・版・指標・年へ戻れる"],
    usage: ["「比較」シートの黄色いセルで都道府県を選ぶ", "2 つの指標は別々のグラフで見る (割り算や合成順位は作らない)"],
    lineage,
  };
  return writeWorkbook(spec, alts, "real", [...COMMON_UNVERIFIED, "横断パックとしての価格・ライセンス・販売ページは未設計 (data-pack-cross の行は 2027-01-05 まで hold)"]);
}

/** DC-07: 持ち込み CSV (架空) を取り込み、比較テンプレートを作って検算する。壊れた CSV を止められるかも検査する */
async function csvCandidate(): Promise<IndexEntry> {
  const csv = "\uFEFFcode,都道府県,店舗数(店),売上(百万円)\n1000,北海道,\"1,200\",30.5\n2000,青森県,0,-\n13000,東京都,X,812\n27000,大阪府,640,455\n47000,沖縄県,85,40\n";
  const r = importAreaCsv(csv, { areas: PREF_AREAS, areaUnit: "prefecture", year: "2025", source: "持ち込み CSV (架空の自社調べ)" });
  if (r.errors.length) throw new Error(`DC-07 の見本 CSV を取り込めない: ${r.errors.join(" / ")}`);
  const metrics = r.metrics.map((m) => ({ ...m, mode: "fictitious" as const, values: Object.fromEntries(PREF_CODES.map((c) => [c, m.values[c] ?? null])) }));
  const spec: ComparisonSpec = {
    title: "DC-07 持ち込みCSVの比較表 (非公開試作)",
    subjectId: "DC-07",
    areaUnit: "prefecture",
    areas: PREF_AREAS,
    metrics,
    selection: ["01000", "13000", "27000"],
    notes: ["この表の値は架空の持ち込み CSV から作った", ...r.fixes.map((f) => `取り込み時の補正: ${f}`)],
    usage: ["自社の CSV (地域コード・値 1〜2 列・見出しに単位) を取り込み直すと表とグラフが更新される", "地域コードの重複・一覧に無いコードは取り込みを止める"],
  };
  const entry = await writeWorkbook(spec, [["北海道", "青森県", "沖縄県"], ["東京都", "東京都", "存在しない県"]], "fictitious", [...COMMON_UNVERIFIED, "購入者の実際の CSV (Shift_JIS・結合セル・合計行) での取り込みは未確認", "単品としての需要は未確認"]);
  // 壊れた CSV を止められるか (検算件数に加える)
  const broken = [
    ["地域コード,件数(件)\n01000,1\n1000,2\n", /重複/],
    ["地域コード,件数(件)\n99000,1\n", /地域一覧に無い/],
    ["地域コード,件数(件)\n01000,約3\n", /どれでもない/],
  ] as const;
  for (const [text, re] of broken) {
    entry.checks++;
    const e = importAreaCsv(text, { areas: PREF_AREAS, areaUnit: "prefecture", year: "2025", source: "架空" }).errors;
    if (!e.some((x) => re.test(x))) { entry.failures.push(`壊れた CSV を止められない: ${re}`); entry.passed = false; }
  }
  entry.checks++;
  if (!r.fixes.some((f) => f.includes("「1000」を「01000」"))) { entry.failures.push("先頭ゼロの補正が記録されない"); entry.passed = false; }
  return entry;
}

/** DC-08: 市区町村 CSV (MUNI の 2023 年値) と行政区域の境界を地域コードで結合し、結合できない行を理由つきで出す */
function gisJoin(): IndexEntry {
  const topo = JSON.parse(fs.readFileSync(path.join(ROOT, "apps/remotion/public/buzz-map/municipalities.topojson"), "utf8"));
  const objectName = Object.keys(topo.objects)[0];
  const license = readJson(datasetPath("geo.ksj-datasets")).datasets?.N03?.license as string | undefined;
  if (!license) throw new Error("行政区域 (N03) の利用条件が台帳に無い");
  const boundaryDate = objectName.match(/_(\d{6})$/)?.[1] ?? "";
  const geoms = topo.objects[objectName].geometries as { properties: Record<string, string | null> }[];
  const input = path.join(LOCAL_ROOT, ".local/data-packs/MUNI-MANUFACTURING/analysis-20261113/inputs/municipal-manufacturing.json");
  const rows = (JSON.parse(fs.readFileSync(input, "utf8")).rows as { areaCode: string; areaName: string; year: number; value: number | null; missingReason?: string }[]).filter((r) => r.year === 2023);
  // 境界の地域コード → 名前。政令指定都市は区の境界しか無いので、市名でまとめる規則を別に持つ
  const boundary = new Map<string, string>();
  const wardsByCity = new Map<string, Set<string>>();
  for (const g of geoms) {
    const p = g.properties;
    const code = n03AreaCodeOf(g);
    if (!code) continue;
    const city = p.N03_003 ?? "";
    const ward = p.N03_004 ?? "";
    boundary.set(code, `${p.N03_001} ${city}${ward}`);
    if (city.endsWith("市") && ward.endsWith("区")) {
      const key = `${p.N03_001} ${city}`;
      if (!wardsByCity.has(key)) wardsByCity.set(key, new Set());
      wardsByCity.get(key)!.add(code);
    }
  }
  const table: string[][] = [["地域コード", "地域名", "製造品出荷額等_2023_百万円", "結合", "規則"]];
  const counts = { direct: 0, dissolve: 0, unmatched: 0 };
  const used = new Set<string>();
  for (const r of rows) {
    const v = r.value === null ? (r.missingReason === "X" ? "秘匿" : "欠測") : String(r.value);
    if (boundary.has(r.areaCode)) { counts.direct++; used.add(r.areaCode); table.push([r.areaCode, r.areaName, v, "結合", "地域コードが一致"]); }
    else if (wardsByCity.has(r.areaName)) { counts.dissolve++; for (const w of wardsByCity.get(r.areaName)!) used.add(w); table.push([r.areaCode, r.areaName, v, "結合", `政令指定都市: 区 ${wardsByCity.get(r.areaName)!.size} 件の境界を市でまとめる`]); }
    else { counts.unmatched++; table.push([r.areaCode, r.areaName, v, "結合できない", `境界 (${boundaryDate}) に地域コードが無い。境界の基準日以降の廃置分合か、コード体系の違いを原典で確認する`]); }
  }
  const unusedBoundary = [...boundary.keys()].filter((c) => !used.has(c));
  const dir = path.join(OUT, "DC-08");
  fs.mkdirSync(dir, { recursive: true });
  const csvText = `\uFEFF${table.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n")}\n`;
  fs.writeFileSync(path.join(dir, "join-table.csv"), csvText);
  const guide = `# DC-08 自治体の統計地図: CSV と境界の結合手順 (非公開試作)\n\n- 境界: 国土数値情報 行政区域 (N03)。この試作の境界は ${boundaryDate.replace(/^(\d{2})(\d{2})(\d{2})$/, "20$1-$2-$3")} 時点。利用条件は台帳 (${datasetPath("geo.ksj-datasets")}) で ${license}。図に「国土数値情報 (行政区域データ) を加工して作成」と書く\n- 値: 社会・人口統計体系 製造品出荷額等 (2023年・百万円)\n\n1. QGIS で境界を読み込み、属性 N03_007 (地域コード) を文字列のまま使う。数値に変換すると先頭のゼロが落ちて北海道〜茨城県が結合できない。\n2. join-table.csv を「区切りテキスト」で読み込み、地域コードの列の型を文字列にする。\n3. 政令指定都市は境界が区ごとなので、「ベクタ → ジオプロセシング → ディゾルブ」で市名ごとにまとめてから結合する (規則の列に「政令指定都市」とある ${counts.dissolve} 市)。\n4. 「結合できない」行 (${counts.unmatched} 件) は地図に出ない。境界の基準日以降に合併・名称変更が無いかを原典で確かめ、境界の版を CSV の年にそろえる。\n5. 秘匿・欠測の自治体は塗らずに斜線などで区別し、0 として塗らない。\n\n結合の集計: コード一致 ${counts.direct}・政令市のまとめ ${counts.dissolve}・結合できない ${counts.unmatched}・値の無い境界 ${unusedBoundary.length}\n`;
  fs.writeFileSync(path.join(dir, "guide.md"), guide);
  const failures: string[] = [];
  let checks = 0;
  const saved = fs.readFileSync(path.join(dir, "join-table.csv"), "utf8").replace(/^\uFEFF/, "").trim().split("\n").slice(1);
  checks++; if (saved.length !== rows.length) failures.push(`結合表の行数 ${saved.length} が入力 ${rows.length} と違う`);
  checks++; if (counts.direct + counts.dissolve + counts.unmatched !== rows.length) failures.push("結合の分類が入力行数と合わない");
  checks++; if (!saved.every((l) => /^\d{5},/.test(l))) failures.push("地域コードが 5 桁の文字列で書かれていない行がある");
  checks++; if (new Set(saved.map((l) => l.slice(0, 5))).size !== saved.length) failures.push("地域コードの重複");
  // 政令市のまとめ: 札幌市は区の境界 10 件を使う (原典の区の数と一致するか)
  checks++; if (wardsByCity.get("北海道 札幌市")?.size !== 10) failures.push(`札幌市の区の境界が 10 件でない (${wardsByCity.get("北海道 札幌市")?.size})`);
  checks++; if (!saved.some((l) => l.includes("秘匿"))) failures.push("秘匿の自治体が「秘匿」と書かれていない");
  checks++; if (!boundaryDate) failures.push("境界の基準日が読めない");
  const rel = `${OUT_REL}/DC-08/join-table.csv`;
  return { subjectId: "DC-08", kind: "gis-join", dataMode: "real", passed: failures.length === 0, checks, failures, unverified: ["QGIS 実機でのディゾルブと結合の操作", `境界 (${boundaryDate}) と値 (2023年) の基準日の違いによる結合漏れ ${counts.unmatched} 件の原因確認`, "結合後の地図の見た目と凡例"], output: rel, sha256: sha(fs.readFileSync(path.join(dir, "join-table.csv"))), command: `${COMMAND} --only DC-08` };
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
  const candidates = readJson(datasetPath("products.strategy")).developmentCandidates as { id: string }[];
  const builders: Record<string, () => Promise<IndexEntry> | IndexEntry> = {
    "DC-01": () => reuse("DC-01", entries.get("MUNI-MANUFACTURING"), "同梱案は MUNI-MANUFACTURING の試作と同じ。業種構成は架空の値"),
    "DC-02": () => reuse("DC-02", entries.get("P-03"), "同梱案は P-03 の試作と同じ。客室稼働率は架空の値"),
    "DC-03": () => cross("DC-03", "出店候補県の比較", [{ productId: "P-01", metricKey: "total-population" }, { productId: "P-08", metricKey: "annual-sales-amount" }], ["人口当たりの販売額や売上の予測には使わない"], ALT, ["宮城県", "広島県", "福岡県"]),
    "DC-04": () => cross("DC-04", "工場立地の下調べ", [{ productId: "P-09", metricKey: "manufacturing-employees" }, { productId: "P-02", metricKey: "active-job-opening-ratio" }], ["有効求人倍率は全職種の値で、製造業の求人や採用できる人数ではない"], ALT, ["群馬県", "栃木県", "茨城県"]),
    "DC-06": () => cross("DC-06", "県勢の現況比較", [{ productId: "P-01", metricKey: "total-population" }, { productId: "P-04", metricKey: "fiscal-strength-index-prefecture" }], ["対象は都道府県。市町村の類似団体比較には使わない", "財政力指数は年度の値"], ALT, ["岩手県", "宮城県", "福島県"]),
    "DC-07": csvCandidate,
    "DC-08": gisJoin,
  };
  for (const c of candidates) {
    if (only && !only.has(c.id)) continue;
    const build = builders[c.id];
    if (!build) { console.log(`- ${c.id} 試作の条件を満たさないため作らない (採否は product-strategy の evaluation)`); continue; }
    const entry = await build();
    entries.set(entry.subjectId, entry);
    console.log(`${entry.passed ? "✓" : "✗"} ${entry.subjectId} ${entry.kind} ${entry.dataMode} 検算 ${entry.checks} 件${entry.failures.length ? ` 失敗: ${entry.failures.slice(0, 3).join(" / ")}` : ""}`);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(indexPath, `${JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), entries: [...entries.values()] }, null, 2)}\n`);
  if ([...entries.values()].some((e) => !e.passed)) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
