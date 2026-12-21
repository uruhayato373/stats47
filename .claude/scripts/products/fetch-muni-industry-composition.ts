/**
 * MUNI-MANUFACTURING の業種構成 (産業中分類 24 業種・2023 年) を e-Stat の一次表から取得し、非公開の入力に書く。
 * DATA-PACK-ROLLOUT-01 PHASE 12。架空の業種構成をこの実データに置き換える。
 *
 *   npx tsx .claude/scripts/products/fetch-muni-industry-composition.ts [--local-root <dir>]
 *
 * 入力の正本: 2024年経済構造実態調査 (製造業事業所調査) 二次集計 地域編 産業中分類別 (全事業所) statsDataId 0004035178。
 * 2023 年の実績で、社会・人口統計体系の市区町村 製造品出荷額等 (2023年) と同じ初回公表の値。
 * 経済センサスの確報を反映した参考表 (0004069480) は総額と一致しないので使わない。
 *
 * 規則:
 * - 原表の単位は万円。百万円へは 100 で割るだけにし、丸めない (総額との照合だけ百万円に丸めて比べる)
 * - 政令指定都市は市の行が総額だけなので、区の行を合計して業種別の値を作る。どれかの区が秘匿 (X) の業種は市も秘匿
 * - 原表に行の無い業種は事業所なしとして 0。秘匿の無い市で「掲載業種の合計 = 総額」を検査し、合わなければ止める
 * - 原表に総額の行しか無い市区町村 (主に小さな町村) は内訳が公表されていない。業種の値は null にし、0 で埋めない
 * - 秘匿の値を差し引きで復元しない。総額が無い市区町村は書かない
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { getAppId } from "../../../packages/ops/src/estat/catalog-api.mjs";
import { to2DigitPrefCode } from "@stats47/area";

const STATS_DATA_ID = "0004035178";
const SHIPMENT = "000004080070"; // 製造品出荷額等【万円】
const ROOT = path.resolve(__dirname, "../../..");
const { values: args } = parseArgs({ options: { "local-root": { type: "string" } } });
const commonDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim();
const LOCAL_ROOT = args["local-root"] ? path.resolve(args["local-root"]) : path.dirname(commonDir);
const TOTALS = path.join(LOCAL_ROOT, ".local/data-packs/MUNI-MANUFACTURING/analysis-20261113/inputs/municipal-manufacturing.json");
export const INDUSTRY_INPUT_REL = ".local/data-packs/MUNI-MANUFACTURING/inputs/industry-composition-2023.json";

type Raw = string; // 数字の文字列か "X"
interface Cell { area: string; areaName: string; ind: string; indName: string; raw: Raw }

async function estat(endpoint: string, params: Record<string, string>) {
  const u = new URL(`https://api.e-stat.go.jp/rest/3.0/app/json/${endpoint}`);
  u.search = new URLSearchParams({ appId: getAppId(), ...params }).toString();
  const res = await fetch(u);
  if (!res.ok) throw new Error(`e-Stat ${endpoint} HTTP ${res.status}`);
  return res.json();
}

async function main() {
  const meta = (await estat("getMetaInfo", { statsDataId: STATS_DATA_ID })).GET_META_INFO.METADATA_INF;
  const classes = (id: string) => [].concat(meta.CLASS_INF.CLASS_OBJ.find((o: { "@id": string }) => o["@id"] === id).CLASS) as { "@code": string; "@name": string }[];
  if (!classes("cat01").some((c) => c["@code"] === SHIPMENT && c["@name"].includes("製造品出荷額等【万円】"))) throw new Error("表章項目の製造品出荷額等【万円】が無い");
  const cat02 = new Map(classes("cat02").map((c) => [c["@code"], c["@name"]]));
  const data = (await estat("getStatsData", { statsDataId: STATS_DATA_ID, cdCat01: SHIPMENT, limit: "100000" })).GET_STATS_DATA.STATISTICAL_DATA;
  const cells: Cell[] = ([].concat(data.DATA_INF.VALUE) as { "@cat02": string; $: string }[]).map((v) => {
    const parts = cat02.get(v["@cat02"])!.split("_"); // 2023000000_2023_<地域コード>_<地域名>_<産業コード>_<産業名>
    if (parts[1] !== "2023") throw new Error(`2023 年以外の行: ${parts.join("_")}`);
    if (!/^\d+$/.test(v.$) && v.$ !== "X") throw new Error(`想定外の値: ${v.$}`);
    return { area: parts[2], areaName: parts[3], ind: parts[4], indName: parts[5], raw: v.$ };
  });
  const industries = [...new Map(cells.filter((c) => c.ind !== "00").map((c) => [c.ind, c.indName])).entries()].sort(([a], [b]) => a.localeCompare(b)).map(([code, label]) => ({ code, label }));
  if (industries.length !== 24) throw new Error(`産業中分類が 24 でない: ${industries.length}`);

  const totalsInput = JSON.parse(fs.readFileSync(TOTALS, "utf8")) as { rows: { areaCode: string; areaName: string; year: number; value: number | null; missingReason?: string }[] };
  const munis = totalsInput.rows.filter((r) => r.year === 2023);
  const muniCodes = new Set(munis.map((m) => m.areaCode));
  const byArea = new Map<string, Map<string, Raw>>();
  for (const c of cells) {
    if (!byArea.has(c.area)) byArea.set(c.area, new Map());
    byArea.get(c.area)!.set(c.ind, c.raw);
  }
  const nameOf = new Map(cells.map((c) => [c.area, c.areaName]));

  const failures: string[] = [];
  const rows: { areaCode: string; areaName: string; total: number | "suppressed"; values: Record<string, number | "suppressed" | null>; breakdown: "published" | "unpublished"; wards?: string[] }[] = [];
  const stats = { direct: 0, designated: 0, unpublished: 0, noFactory: 0, sumChecked: 0 };
  for (const m of munis) {
    const own = byArea.get(m.areaCode);
    if (!own) {
      // 原表に行が無い = 製造業の事業所なし。総額が 0 であることを確かめる
      if (m.value !== 0) failures.push(`${m.areaCode} ${m.areaName}: 原表に行が無いのに総額が ${m.value}`);
      stats.noFactory++;
      continue;
    }
    const cityName = nameOf.get(m.areaCode)!;
    const hasIndustries = [...own.keys()].some((k) => k !== "00");
    let sources: Map<string, Raw>[] = [own];
    let wards: string[] | undefined;
    if (!hasIndustries) {
      // 政令指定都市: 同じ県で市名から始まり「区」で終わる、市区町村の一覧に無い地域
      wards = [...byArea.keys()].filter((a) => to2DigitPrefCode(a) === to2DigitPrefCode(m.areaCode) && !muniCodes.has(a) && a !== m.areaCode && nameOf.get(a)!.startsWith(cityName) && nameOf.get(a)!.endsWith("区")).sort();
      if (!wards.length) {
        // 内訳の公表が無い。総額だけを照合して、業種は null のまま書く
        const totalRaw = own.get("00")!;
        const total = totalRaw === "X" ? "suppressed" as const : Number(totalRaw) / 100;
        const expected = m.value === null ? (m.missingReason === "X" ? "suppressed" : null) : m.value;
        if ((total === "suppressed" ? "suppressed" : Math.round(total)) !== expected) failures.push(`${m.areaName}: 総額 ${total} が社会・人口統計体系の ${expected} と違う`);
        rows.push({ areaCode: m.areaCode, areaName: m.areaName, total, values: Object.fromEntries(industries.map(({ code }) => [code, null])), breakdown: "unpublished" });
        stats.unpublished++;
        continue;
      }
      sources = wards.map((w) => byArea.get(w)!);
      const wardTotals = sources.map((s) => s.get("00"));
      if (wardTotals.every((t) => t !== undefined && t !== "X")) {
        const sum = wardTotals.reduce((t, v) => t + Number(v), 0);
        if (own.get("00") !== "X" && sum !== Number(own.get("00"))) failures.push(`${m.areaName}: 区の総額の合計 ${sum} が市の総額 ${own.get("00")} と違う (区の対応付けの誤り)`);
      }
      stats.designated++;
    } else stats.direct++;
    const values: Record<string, number | "suppressed" | null> = {};
    for (const { code } of industries) {
      const parts = sources.map((s) => s.get(code));
      if (parts.some((p) => p === "X")) values[code] = "suppressed";
      else values[code] = parts.reduce((t, p) => t + (p === undefined ? 0 : Number(p)), 0) / 100;
    }
    const totalRaw = own.get("00");
    const total = totalRaw === "X" ? "suppressed" as const : Number(totalRaw) / 100;
    // 総額は社会・人口統計体系の値 (百万円の整数) と一致する
    const expected = m.value === null ? (m.missingReason === "X" ? "suppressed" : null) : m.value;
    if ((total === "suppressed" ? "suppressed" : Math.round(total)) !== expected) failures.push(`${m.areaName}: 総額 ${total} が社会・人口統計体系の ${expected} と違う`);
    // 秘匿の無い市は、掲載業種の合計が総額に一致する (行の無い業種 = 0 の根拠)
    if (total !== "suppressed" && Object.values(values).every((v) => v !== "suppressed")) {
      const sum = Object.values(values).reduce<number>((t, v) => t + (v as number), 0);
      stats.sumChecked++;
      if (Math.abs(sum - total) > 0.005) failures.push(`${m.areaName}: 業種の合計 ${sum} が総額 ${total} と違う`);
    }
    rows.push({ areaCode: m.areaCode, areaName: m.areaName, total, values, breakdown: "published", ...(wards ? { wards } : {}) });
  }
  if (failures.length) {
    console.error(failures.slice(0, 20).join("\n"));
    throw new Error(`検査 ${failures.length} 件が失敗。入力を書かない`);
  }
  const t = meta.TABLE_INF;
  const out = {
    schemaVersion: 1,
    source: {
      statsDataId: STATS_DATA_ID,
      statName: t.STATISTICS_NAME,
      title: t.TITLE_SPEC?.TABLE_NAME ?? t.TITLE?.$,
      openDate: t.OPEN_DATE,
      updatedDate: t.UPDATED_DATE,
      url: `https://www.e-stat.go.jp/dbview?sid=${STATS_DATA_ID}`,
      item: "製造品出荷額等",
      year: "2023",
      rawUnit: "万円",
      unit: "百万円",
      retrievedAt: new Date().toISOString(),
      rules: [
        "万円を 100 で割って百万円にした。丸めていない",
        "政令指定都市は区の値を合計した。どれかの区が秘匿の業種は市も秘匿",
        "原表に行の無い業種は事業所なしとして 0。秘匿の無い市で業種の合計が総額に一致することを確かめた",
        "原表に総額の行しか無い市区町村は内訳が公表されていないので、業種の値を null にした (0 で埋めない)",
        "秘匿の値を差し引きで復元しない",
      ],
    },
    industries,
    checks: stats,
    rows,
  };
  const dest = path.join(LOCAL_ROOT, INDUSTRY_INPUT_REL);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`✓ ${rows.length} 市区町村 (直接 ${stats.direct}・政令市 ${stats.designated}・内訳非公表 ${stats.unpublished}・事業所なし ${stats.noFactory}・合計を照合 ${stats.sumChecked}) → ${path.relative(LOCAL_ROOT, dest)}`);
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
