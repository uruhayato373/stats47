/**
 * municipal-peer の生成物の検算。生成器の計算結果を信じず、出力した年ごとの原数 CSV と Excel の「データ」シートの人口から
 * 率・区分・順位・中央値を数え直し、「比較」シートの数式は workbook-verify の評価器で別の選び方まで計算する。
 */
import ExcelJS from "exceljs";
import {
  PEER_BANDS,
  PEER_BLOCK,
  PEER_FIRST,
  PEER_FIXED,
  PEER_METRICS,
  PEER_SHEET,
  PEER_SLOTS,
  PEER_YEARS,
  blockStart,
} from "./municipal-peer";
import { FormulaEvaluator, type VerifyResult } from "./workbook-verify";

/** CSV (全列引用符) を行の配列にする */
export function parseQuotedCsv(text: string): string[][] {
  return text
    .replace(/^﻿/, "")
    .split("\r\n")
    .filter(Boolean)
    .map((line) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((m) => m[1].replace(/""/g, '"')));
}

const near = (a: unknown, b: number) => typeof a === "number" && Math.abs(a - b) < 1e-9;
const isError = (v: unknown) => typeof v === "object" && v !== null && "error" in v;

export async function verifyPeerWorkbook(buffer: Buffer, annualCsv: string, selections: readonly (readonly string[])[]): Promise<VerifyResult> {
  const failures: string[] = [];
  let checks = 0;
  const ok = (cond: boolean, msg: string) => {
    checks += 1;
    if (!cond && failures.length < 50) failures.push(msg);
  };
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  const data = wb.getWorksheet(PEER_SHEET.data);
  const cmp = wb.getWorksheet(PEER_SHEET.compare);
  if (!data || !cmp) return { checks: 1, failures: ["比較・データのシートが無い"] };

  const counts = new Map<string, number | null>();
  for (const [code, , key, , year, value] of parseQuotedCsv(annualCsv).slice(1)) counts.set(`${code}|${key}|${year}`, value === "" ? null : Number(value));

  interface Expect { row: number; code: string; name: string; pref: string; population: number | null; band: string; rates: (number | null)[] }
  const towns: Expect[] = [];
  for (let r = 2; r <= data.rowCount; r += 1) {
    const code = data.getCell(r, 1).value;
    ok(typeof code === "string" && /^\d{5}$/.test(code), `データ!A${r} の地域コードが5桁の文字列`);
    const name = String(data.getCell(r, 2).value);
    const rawPop = data.getCell(r, 4).value;
    const population = typeof rawPop === "number" ? rawPop : null;
    const band = population !== null && population > 0 ? PEER_BANDS.find((b) => population < b.max)!.label : "";
    const rates = PEER_METRICS.map((m) => {
      const values = PEER_YEARS.map((y) => counts.get(`${code}|${m.key}|${y}`) ?? null);
      if (values.some((v) => v === null) || !population) return null;
      return (values.reduce<number>((t, v) => t + (v as number), 0) / PEER_YEARS.length / population) * 1000;
    });
    towns.push({ row: r, code: String(code), name, pref: name.split(" ")[0], population, band, rates });
  }
  ok(towns.length * PEER_METRICS.length * PEER_YEARS.length === counts.size, `原数の行数 ${counts.size} が町の数と合う`);

  const expectCell = PEER_METRICS.map((_, j) => {
    const group = (key: (t: Expect) => string) => {
      const out = new Map<string, number[]>();
      for (const t of towns) {
        const v = t.rates[j];
        if (v === null) continue;
        const list = out.get(key(t)) ?? [];
        list.push(v);
        out.set(key(t), list);
      }
      for (const list of out.values()) list.sort((a, b) => a - b);
      return out;
    };
    const band = group((t) => t.band);
    const pref = group((t) => t.pref);
    return (t: Expect) => {
      const b = band.get(t.band) ?? [];
      const p = pref.get(t.pref) ?? [];
      const v = t.rates[j];
      const rank = (list: number[]) => (v === null ? null : list.length - list.reduce((n, x) => n + (x <= v ? 1 : 0), 0) + 1);
      const med = b.length === 0 ? null : (b[Math.floor((b.length - 1) / 2)] + b[Math.ceil((b.length - 1) / 2)]) / 2;
      return { rate: v, bandRank: rank(b), bandN: b.length, bandMedian: med, prefRank: rank(p), prefN: p.length };
    };
  });

  const byName = new Map(towns.map((t) => [t.name, t]));
  for (const t of towns) {
    ok(String(data.getCell(t.row, 5).value ?? "") === t.band, `${t.name} の人口区分`);
    PEER_METRICS.forEach((m, j) => {
      const e = expectCell[j](t);
      const at = (offset: number) => data.getCell(t.row, blockStart(j) + offset).value;
      ok(e.rate === null ? at(0) === null && String(at(1)) !== "" : near(at(0), e.rate), `${t.name} ${m.label} の率`);
      ok((at(2) ?? null) === e.bandRank && at(3) === e.bandN, `${t.name} ${m.label} の区分内順位`);
      ok(e.bandMedian === null ? at(4) === null : near(at(4), e.bandMedian), `${t.name} ${m.label} の区分の中央値`);
      ok((at(5) ?? null) === e.prefRank && at(6) === e.prefN, `${t.name} ${m.label} の県内順位`);
    });
  }
  ok(data.columnCount === PEER_FIXED + PEER_METRICS.length * PEER_BLOCK, "データの列数");

  const defaults = Array.from({ length: PEER_SLOTS }, (_, i) => String(cmp.getCell(PEER_FIRST + i, 1).value));
  const bandTop = PEER_FIRST + PEER_SLOTS + 2;
  const prefTop = bandTop + 2 + PEER_SLOTS + 1;
  [defaults, ...selections].forEach((names, si) => {
    const overrides = new Map<string, string>(names.map((n, i) => [`${PEER_SHEET.compare}!A${PEER_FIRST + i}`, n]));
    const ev = new FormulaEvaluator(wb, overrides);
    const get = (addr: string) => ev.cell(PEER_SHEET.compare, addr) as unknown;
    const first = byName.get(names[0]);
    names.forEach((name, i) => {
      const r = PEER_FIRST + i;
      const town = byName.get(name);
      const status = !town ? "地域名が一覧にない" : names.slice(0, i).includes(name) ? "重複した選択" : "";
      ok(String(get(`C${r}`) ?? "") === status, `選択${si} 行${r} の状態 (${status || "正常"})`);
      PEER_METRICS.forEach((m, j) => {
        const letter = String.fromCharCode(70 + j);
        const e = status ? null : expectCell[j](town!);
        const got = get(`${letter}${r}`);
        ok(e?.rate == null ? isError(got) : near(got, e.rate), `選択${si} 行${r} ${m.label} の率`);
        const bandText = String(get(`${letter}${bandTop + 2 + i}`) ?? "");
        const prefText = String(get(`${letter}${prefTop + 2 + i}`) ?? "");
        ok(bandText === (e?.rate == null ? "" : `${e.bandRank} / ${e.bandN}`), `選択${si} 行${r} ${m.label} の区分内順位の表示`);
        ok(prefText === (e?.rate == null ? "" : `${e.prefRank} / ${e.prefN}`), `選択${si} 行${r} ${m.label} の県内順位の表示`);
      });
    });
    PEER_METRICS.forEach((m, j) => {
      const e = first ? expectCell[j](first) : null;
      const got = get(`${String.fromCharCode(70 + j)}${PEER_FIRST + PEER_SLOTS}`);
      ok(e?.rate == null ? isError(got) : near(got, e.bandMedian!), `選択${si} ${m.label} の中央値`);
    });
  });
  return { checks, failures };
}
