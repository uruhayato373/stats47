/**
 * 生成した比較テンプレート (.xlsx) を読み直して検査する。生成器のコードを通らずに、ファイルの中の
 * 数式を自前の評価器で計算し、元の入力 (spec) から求めた期待値と突き合わせる。
 *
 * 検査するもの (どれも実機の再計算・印刷の確認とは別。実機は未確認として記録する):
 * - 地域コードが先頭ゼロつきの文字列で保たれている
 * - 選択セルに一覧からの入力規則がある
 * - 既定の選択でファイルに入っているキャッシュ値が、数式の評価結果と一致する
 * - 既定以外の 2 通り以上の選択に差し替えて評価すると、グラフ用の列が元の入力と一致する (欠測・秘匿・重複は #N/A)
 * - グラフ部品の参照範囲が「比較」(構成) シートのグラフ用の列を指し、画像ではない
 * - 印刷の設定 (横向き・幅 1 ページ)
 */
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { type ComparisonSpec, colNumber, expectedRow, expectedShares, FIRST_ROW, SHEET } from "./comparison-workbook";

type V = number | string | boolean | null | { error: string } | V[][];
const NA = { error: "#N/A" } as const;
const isErr = (v: V): v is { error: string } => typeof v === "object" && v !== null && !Array.isArray(v) && "error" in v;

/** 対応する書き方: 数値・文字列・参照・範囲・IF・IFERROR・INDEX・MATCH(完全一致)・COUNTIF(一致)・NA・OR・AND・SUM と四則・比較・& */
export class FormulaEvaluator {
  private cache = new Map<string, V>();
  constructor(private readonly wb: ExcelJS.Workbook, private readonly overrides = new Map<string, V>()) {}

  cell(sheet: string, addr: string): V {
    const key = `${sheet}!${addr}`;
    if (this.overrides.has(key)) return this.overrides.get(key)!;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const ws = this.wb.getWorksheet(sheet);
    if (!ws) throw new Error(`シートなし: ${sheet}`);
    const raw = ws.getCell(addr).value as unknown;
    let v: V;
    if (raw && typeof raw === "object" && "formula" in (raw as object)) v = this.evaluate((raw as { formula: string }).formula, sheet);
    else if (raw === undefined || raw === null) v = null;
    else if (typeof raw === "object" && raw !== null && "richText" in (raw as object)) v = (raw as { richText: { text: string }[] }).richText.map((t) => t.text).join("");
    else v = raw as V;
    this.cache.set(key, v);
    return v;
  }

  evaluate(formula: string, sheet: string): V {
    return this.run(parse(formula), sheet);
  }

  private run(node: Node, sheet: string): V {
    const scalar = (v: V): V => (Array.isArray(v) ? v[0]?.[0] ?? null : v);
    const num = (v: V): number | { error: string } => { const x = scalar(v); if (isErr(x)) return x; if (x === null || x === "") return 0; if (typeof x === "number") return x; if (typeof x === "boolean") return x ? 1 : 0; const n = Number(x); return Number.isNaN(n) ? { error: "#VALUE!" } : n; };
    const text = (v: V) => { const x = scalar(v); return x === null ? "" : String(x); };
    const eq = (a: V, b: V) => { const x = scalar(a) ?? "", y = scalar(b) ?? ""; return typeof x === "string" && typeof y === "string" ? x.toLowerCase() === y.toLowerCase() : x === y; };
    switch (node.t) {
      case "num": return node.v;
      case "str": return node.v;
      case "bool": return node.v;
      case "ref": return this.ref(node.v, sheet);
      case "neg": { const x = num(this.run(node.a, sheet)); return isErr(x) ? x : -x; }
      case "bin": {
        const a = this.run(node.a, sheet), b = this.run(node.b, sheet);
        if (node.op === "&") { const x = scalar(a), y = scalar(b); return isErr(x) ? x : isErr(y) ? y : text(x) + text(y); }
        if (["+", "-", "*", "/"].includes(node.op)) {
          const x = num(a), y = num(b);
          if (isErr(x)) return x;
          if (isErr(y)) return y;
          return node.op === "+" ? x + y : node.op === "-" ? x - y : node.op === "*" ? x * y : y === 0 ? { error: "#DIV/0!" } : x / y;
        }
        const x = scalar(a), y = scalar(b);
        if (isErr(x)) return x;
        if (isErr(y)) return y;
        if (node.op === "=") return eq(x, y);
        if (node.op === "<>") return !eq(x, y);
        const p = num(x), r = num(y);
        if (isErr(p) || isErr(r)) return NA;
        return node.op === "<" ? p < r : node.op === ">" ? p > r : node.op === "<=" ? p <= r : p >= r;
      }
      case "fn": return this.call(node.name.toUpperCase(), node.args.map((a) => () => this.run(a, sheet)), { num, eq, scalar, text });
    }
  }

  private ref(text: string, sheet: string): V {
    const m = text.match(/^(?:'([^']+)'!|([^!']+)!)?\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/);
    if (!m) throw new Error(`参照の解析: ${text}`);
    const sh = m[1] ?? m[2] ?? sheet;
    const c1 = colNumber(m[3]), r1 = Number(m[4]);
    if (!m[5]) return this.cell(sh, `${m[3]}${r1}`);
    const c2 = colNumber(m[5]), r2 = Number(m[6]);
    const out: V[][] = [];
    for (let r = r1; r <= r2; r += 1) {
      const row: V[] = [];
      for (let c = c1; c <= c2; c += 1) row.push(this.cell(sh, `${letters(c)}${r}`));
      out.push(row);
    }
    return out;
  }

  private call(fn: string, args: (() => V)[], h: { num: (v: V) => number | { error: string }; eq: (a: V, b: V) => boolean; scalar: (v: V) => V; text: (v: V) => string }): V {
    const flat = (v: V): V[] => (Array.isArray(v) ? v.flat() : [v]);
    switch (fn) {
      case "NA": return NA;
      case "ISNUMBER": { const v = h.scalar(args[0]()); return typeof v === "number"; }
      case "IF": { const c = h.scalar(args[0]()); if (isErr(c)) return c; const truthy = typeof c === "number" ? c !== 0 : Boolean(c); return truthy ? args[1]() : args[2] ? args[2]() : false; }
      case "IFERROR": { const v = h.scalar(args[0]()); return isErr(v) ? args[1]() : v; }
      case "OR": return args.some((a) => { const v = h.scalar(a()); return !isErr(v) && Boolean(v); });
      case "AND": return args.every((a) => { const v = h.scalar(a()); return !isErr(v) && Boolean(v); });
      case "SUM": return (args.map((a) => a()) as unknown[]).flat(Infinity as 1).reduce<number>((t, v) => t + (typeof v === "number" ? v : 0), 0); // 範囲は 2 次元なので深さを問わず平らにする
      case "INDEX": {
        const range = args[0]();
        if (!Array.isArray(range)) return range;
        const r = h.num(args[1]()); if (isErr(r)) return r;
        const c = args[2] ? h.num(args[2]()) : 1; if (isErr(c)) return c;
        const v = range[r - 1]?.[c - 1];
        return v === undefined ? { error: "#REF!" } : v === null ? 0 : v; // Excel と同じく空白は 0 を返す
      }
      case "MATCH": {
        const key = h.scalar(args[0]()); if (isErr(key)) return key;
        const range = flat(args[1]());
        const idx = range.findIndex((v) => h.eq(v, key));
        return idx < 0 ? NA : idx + 1;
      }
      case "COUNTIF": {
        const range = flat(args[0]());
        const key = h.scalar(args[1]());
        return range.filter((v) => h.eq(v, key)).length;
      }
      default: throw new Error(`未対応の関数: ${fn}`);
    }
  }
}

interface Token { k: "num" | "str" | "ref" | "fn" | "op" | "bool"; v: string }
function tokenize(f: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < f.length) {
    const ch = f[i];
    if (ch === " ") { i += 1; continue; }
    if (ch === '"') { let s = ""; i += 1; while (i < f.length) { if (f[i] === '"' && f[i + 1] === '"') { s += '"'; i += 2; continue; } if (f[i] === '"') break; s += f[i]; i += 1; } i += 1; out.push({ k: "str", v: s }); continue; }
    const two = f.slice(i, i + 2);
    if (["<>", "<=", ">="].includes(two)) { out.push({ k: "op", v: two }); i += 2; continue; }
    if ("()+-*/&=<>,".includes(ch)) { out.push({ k: "op", v: ch }); i += 1; continue; }
    const refRe = /^(?:'[^']+'!|[^\s!'(),"]+!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?/;
    const rm = f.slice(i).match(refRe);
    const fm = f.slice(i).match(/^[A-Za-z][A-Za-z0-9.]*(?=\()/);
    if (fm) { out.push({ k: "fn", v: fm[0] }); i += fm[0].length; continue; }
    if (rm) { out.push({ k: "ref", v: rm[0] }); i += rm[0].length; continue; }
    const nm = f.slice(i).match(/^\d+(\.\d+)?/);
    if (nm) { out.push({ k: "num", v: nm[0] }); i += nm[0].length; continue; }
    const bm = f.slice(i).match(/^(TRUE|FALSE)/);
    if (bm) { out.push({ k: "bool", v: bm[0] }); i += bm[0].length; continue; }
    throw new Error(`式の字句: ${f.slice(i, i + 12)}`);
  }
  return out;
}
type Node =
  | { t: "num"; v: number } | { t: "str"; v: string } | { t: "bool"; v: boolean } | { t: "ref"; v: string }
  | { t: "neg"; a: Node } | { t: "bin"; op: string; a: Node; b: Node } | { t: "fn"; name: string; args: Node[] };

function parse(formula: string): Node {
  const tokens = tokenize(formula);
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];
  const expect = (v: string) => { if (next()?.v !== v) throw new Error(`式の解析: ${v} が必要 (${formula})`); };
  const level = (ops: string[], below: () => Node) => (): Node => {
    let a = below();
    while (peek()?.k === "op" && ops.includes(peek().v)) { const op = next().v; a = { t: "bin", op, a, b: below() }; }
    return a;
  };
  const primary = (): Node => {
    const t = next();
    if (!t) throw new Error(`式の解析: 途中で終わる (${formula})`);
    if (t.k === "num") return { t: "num", v: Number(t.v) };
    if (t.k === "str") return { t: "str", v: t.v };
    if (t.k === "bool") return { t: "bool", v: t.v === "TRUE" };
    if (t.k === "ref") return { t: "ref", v: t.v };
    if (t.v === "-") return { t: "neg", a: primary() };
    if (t.v === "(") { const n = cmp(); expect(")"); return n; }
    if (t.k === "fn") {
      expect("(");
      const args: Node[] = [];
      if (peek()?.v !== ")") { args.push(cmp()); while (peek()?.v === ",") { next(); args.push(cmp()); } }
      expect(")");
      return { t: "fn", name: t.v, args };
    }
    throw new Error(`式の解析: 想定外の記号 ${t.v} (${formula})`);
  };
  const mul = level(["*", "/"], primary);
  const add = level(["+", "-"], mul);
  const cat = level(["&"], add);
  const cmp = level(["=", "<>", "<", ">", "<=", ">="], cat);
  const root = cmp();
  if (i !== tokens.length) throw new Error(`式の解析: 余りがある (${formula})`);
  return root;
}

function letters(n: number) { let s = ""; for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s; return s; }

export interface VerifyResult { checks: number; failures: string[] }

/** spec と生成物を突き合わせる。selections は既定以外に試す選択 (地域名の配列) */
export async function verifyComparisonWorkbook(buffer: Buffer, spec: ComparisonSpec, selections: readonly (readonly string[])[]): Promise<VerifyResult> {
  const failures: string[] = [];
  let checks = 0;
  const ok = (cond: boolean, msg: string) => { checks += 1; if (!cond) failures.push(msg); };
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  const cmp = wb.getWorksheet(SHEET.compare);
  const data = wb.getWorksheet(SHEET.data);
  ok(!!cmp && !!data, "比較・データのシートがある");
  if (!cmp || !data) return { checks, failures };
  const k = spec.selection.length;
  const last = FIRST_ROW + k - 1;
  const m = spec.metrics.length;

  // 地域コードは文字列で先頭ゼロを保つ
  for (let r = 2; r <= spec.areas.length + 1; r += 1) {
    const v = data.getCell(r, 1).value;
    ok(typeof v === "string" && /^\d{5}$/.test(v), `データ!A${r} の地域コードが5桁の文字列`);
  }
  const zero = spec.areas.find((a) => a.code.startsWith("0"));
  if (zero) ok(data.getColumn(1).values.includes(zero.code), `先頭ゼロのコード ${zero.code} が残る`);
  // 入力規則
  for (let r = FIRST_ROW; r <= last; r += 1) {
    const dv = cmp.getCell(r, 1).dataValidation;
    ok(dv?.type === "list" && String(dv.formulae?.[0]).includes(SHEET.data), `比較!A${r} に一覧の入力規則`);
  }
  // 印刷
  ok(cmp.pageSetup.orientation === "landscape" && cmp.pageSetup.fitToWidth === 1, "比較シートは横向き・幅1ページ");

  const chartCol = (j: number) => letters(4 + m + j);
  const compare = (ev: FormulaEvaluator, names: readonly string[], label: string) => {
    for (let i = 0; i < k; i += 1) {
      const r = FIRST_ROW + i;
      const exp = expectedRow(spec, names, i);
      ok(String(ev.cell(SHEET.compare, `B${r}`) ?? "") === exp.code, `${label} 行${r} の地域コード`);
      ok(String(ev.cell(SHEET.compare, `C${r}`) ?? "") === exp.status, `${label} 行${r} の状態 (${exp.status || "正常"})`);
      for (let j = 0; j < m; j += 1) {
        const got = ev.cell(SHEET.compare, `${chartCol(j)}${r}`);
        const want = exp.metrics[j].chart;
        ok(want === null ? isErr(got as V) : typeof got === "number" && Math.abs(got - want) < 1e-9, `${label} 行${r} ${spec.metrics[j].label} のグラフ値 (期待 ${want ?? "#N/A"})`);
        const disp = ev.cell(SHEET.compare, `${letters(4 + j)}${r}`);
        const wantDisp = exp.metrics[j].display;
        ok(disp === wantDisp || (typeof wantDisp === "number" && disp === wantDisp), `${label} 行${r} ${spec.metrics[j].label} の表示 (期待 ${wantDisp})`);
      }
      if (spec.composition) {
        const es = expectedShares(spec, names, i);
        es.shares.forEach((want, ci) => {
          const got = ev.cell(SHEET.comp, `${letters(3 + ci)}${r}`);
          ok(want === null ? isErr(got as V) : typeof got === "number" && Math.abs(got - want) < 1e-9, `${label} 構成 行${r} 内訳${ci + 1} (期待 ${want ?? "#N/A"})`);
        });
        ok(String(ev.cell(SHEET.comp, `B${r}`) ?? "") === es.reason, `${label} 構成 行${r} の理由 (${es.reason || "なし"})`);
      }
    }
  };
  // 既定の選択: 数式の評価とキャッシュ値の一致
  const defaults = spec.selection.map((code) => spec.areas.find((a) => a.code === code)!.name);
  const base = new FormulaEvaluator(wb);
  compare(base, defaults, "既定");
  for (let r = FIRST_ROW; r <= last; r += 1) {
    for (let j = 0; j < m; j += 1) {
      const raw = cmp.getCell(`${chartCol(j)}${r}`).value as { result?: unknown } | null;
      const cached = raw && typeof raw === "object" ? raw.result : undefined;
      const got = base.cell(SHEET.compare, `${chartCol(j)}${r}`);
      ok(isErr(got as V) ? typeof cached === "object" && cached !== null && "error" in (cached as object) : cached === got, `キャッシュ値と評価の一致 ${chartCol(j)}${r}`);
    }
  }
  // 別の選択に差し替え
  selections.forEach((names, si) => {
    const overrides = new Map<string, V>();
    names.forEach((name, i) => overrides.set(`${SHEET.compare}!A${FIRST_ROW + i}`, name));
    compare(new FormulaEvaluator(wb, overrides), names, `選択${si + 2}`);
  });

  // 横断パック: 構成元シートで列ごとに元の商品・版・指標・年・地域単位へ戻れる
  if (spec.lineage) {
    const lin = wb.getWorksheet(SHEET.lineage);
    ok(!!lin, "構成元シートがある");
    spec.lineage.forEach((l, i) => {
      const row = lin ? [1, 2, 3, 4, 5, 6].map((c) => lin.getCell(i + 2, c).value) : [];
      ok(JSON.stringify(row) === JSON.stringify([l.column, l.productId, l.version, l.metricKey, l.year, l.areaUnit]), `構成元 ${l.column} が ${l.productId} ${l.version} ${l.metricKey} ${l.year} に戻れる`);
    });
  }

  // グラフ部品
  const zip = await JSZip.loadAsync(buffer);
  const chartFiles = Object.keys(zip.files).filter((p) => /^xl\/charts\/chart\d+\.xml$/.test(p));
  ok(chartFiles.length === m + (spec.composition ? 1 : 0), `グラフの数 ${chartFiles.length}`);
  const media = Object.keys(zip.files).filter((p) => p.startsWith("xl/media/"));
  ok(media.length === 0, "グラフを画像で代用していない");
  const refs = (await Promise.all(chartFiles.map((p) => zip.file(p)!.async("string")))).map((x) => [...x.matchAll(/<c:f>([^<]+)<\/c:f>/g)].map((mm) => mm[1].replace(/&apos;/g, "'")));
  for (let j = 0; j < m; j += 1) {
    const want = `'${SHEET.compare}'!$${chartCol(j)}$${FIRST_ROW}:$${chartCol(j)}$${last}`;
    ok(refs.some((list) => list.includes(want)), `グラフが ${want} を参照`);
  }
  ok(refs.every((list) => list.some((f) => f.endsWith(`$A$${FIRST_ROW}:$A$${last}`))), "グラフの項目が選択した地域");
  const sheetRels = await Promise.all(Object.keys(zip.files).filter((p) => /^xl\/worksheets\/_rels\/.+\.rels$/.test(p)).map((p) => zip.file(p)!.async("string")));
  ok(sheetRels.some((t) => t.includes("drawing")), "シートからグラフの描画部品への参照");
  return { checks, failures };
}
