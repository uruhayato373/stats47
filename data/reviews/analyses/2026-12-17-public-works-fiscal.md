---
title: 公共事業は無駄か: 4 仮説の判定と記事の下書き
date: 2026-12-17
domain: content
author: Claude Code
tasks: [CONTENT-PUBLIC-WORKS-FISCAL-01]
---

# 公共事業は無駄か: 4 仮説の判定 (2026-12-17)

原票: `CONTENT-PUBLIC-WORKS-FISCAL-01`(issue #1245)。仮説 ①〜④ を、公開 R2 の `app/stats/<key>/values.json` (読み取りのみ) で確かめた記録。
下書き: `contents/blog/public-works-debt-burden-prefecture/` (published: false・critic 未実施)。

## 結論 (判定)

| 仮説 | 判定 | r と n (主分析 = 47県) | 理由 1 句 |
|---|---|---|---|
| ① 1人あたり普通建設事業費 × 財政力指数 (弱い県ほど高い) | 支持 (人口あたりのみ。共通原因を揃えると弱まる) | r=-0.77 [-0.86,-0.61] n=47 (2018-22平均)。東京除く -0.85 n=46 / 岩宮福除く -0.79 n=44 / 両方除く -0.88 n=43 | 向きは全窓・全標本で一致。面積あたりでは +0.60 と逆転し、偏相関(log密度) -0.38、(log密度+log人口) -0.07 [-0.36,+0.23] で全47県では 0 と区別できない |
| ② 1990年代の建設費 × 今の実質公債費比率・将来負担比率 (正) | 棄却 | RPDS r=-0.05 [-0.33,+0.24] n=47 / FBR r=-0.01 [-0.29,+0.28] n=47 (建設費=1990-99平均、指標=2018-22平均)。東京除く -0.09/-0.03、岩宮福除く -0.07/-0.02、両方除く -0.12/-0.05 | 向きも大きさも仮説と合わない。最古の観測 2008-12年度は RPDS で +0.28 [-0.01,+0.53] と弱い正だが 2016年度以降は -0.08〜-0.02 に消え、FBR は 2011年度の -0.26 から始まる。1990年代の借金の指標が無いため「時間差」そのものは直接検証できない (その点はデータ不足) |
| ③ 経常収支比率 × 土木費の構成比 (負) | 支持 (弱い・窓と東京の有無で振れる) | 2018-22: r=-0.28 [-0.52,+0.01] n=47 (区間が 0 をまたぐ)。東京除く -0.48 n=46 / 岩宮福除く -0.32 n=44 / 両方除く -0.55 n=43。2008-22: -0.42 / 1990-99: -0.67 (47県) | 向きは 12 通り (3窓×4標本) すべて負。強さは -0.28〜-0.74。偏相関(log密度+log人口) は全47県 -0.38 だが東京除くと -0.03 で、東京 1 点への依存が大きい |
| ④ 地方交付税への依存 × 普通建設事業費 (正) | 支持 (人口あたりのみ。共通原因を揃えると 0 と区別できない) | 交付税割合×1人あたり建設費 r=+0.78 [+0.63,+0.87] n=47 (2018-22)。東京除く +0.82 / 岩宮福除く +0.82 / 両方除く +0.87 | 面積あたりでは -0.49 と逆向き。偏相関(log密度) +0.44 [+0.18,+0.65]、(log密度+log人口) +0.15 [-0.15,+0.42] で全47県では 0 と区別できない (東京・岩宮福除く 43県では +0.33 [+0.03,+0.58]) |

横断の読み: 「人口あたり」で強く出る関係 (①④) は「面積あたり」で符号が反転し、人口規模を揃えると消える。人口密度 (log) との相関は FSI +0.84 / 1人あたり建設費 -0.75 / 地方交付税割合 -0.81 で、共通の原因は人口の少なさ・密度の低さ。因果としては読めない。

## 記事化の判断

- 軸は ② 1 本に絞った (原票の第一候補)。棄却されたこと自体を答えにした。①④ は「代わりに強く出た関係」として 1 節だけ、③ は記事に入れない (県決算だけでは土木費が重複し、窓依存が大きい)。
- 4 型の宣言: 教科書型 (統計の定義と読み方・読み違えやすい点を説明し、財政指標の各地の状況を見せる)。論文型は問いの台帳 (issues) に結びつけないと名乗れないので参照型/教科書型。**`data/content/content-types.json` の assignments に行が無いと quality-gate が止まる。今回は範囲外のため未追加。** 追加案: `{ "id": "blog:public-works-debt-burden-prefecture", "type": "type:textbook", "reason": "財政指標 (実質公債費比率・将来負担比率・地方交付税割合) の定義と読み違えやすい点を説明しつつ、建設費との関係を確かめる" }`
- 既存記事との重なり (`https://storage.stats47.jp/app/blog/all.json` 989 件を題・slug・description で検索): `future-burden-ratio-extreme-gap` (将来負担の 2022 年度の地域差)、`ordinary-construction-expenses-prefecture-prefecture-gap` (2022 年の建設費の総額の分布)、`expenditure-structure-comparison` (歳出構成比)、`welfare-expenses-squeeze` (民生費と土木費の逆転)、`allocation-tax-area` (交付税と面積)。1990年代の建設費 × 今の借金の関係、4 仮説の判定、棄却は未掲載。関連として 3 本へ本文からリンクした。

## 方法

- データ: R2 `app/stats/<key>/values.json` の 47 県 (欠測なし)。指標キーは下記スクリプトの `KEYS` と、metric 定義 `data/metrics/<key>.ts` (単位・年度/暦年の型は `build-metric-definition-sheet.ts` で確認)。
  - 普通建設事業費 `ordinary-construction-expenses-prefecture` (千円・年度) ÷ 総人口 `total-population` (人・同じ年の暦年値) = 1人あたり (千円/人)
  - 土木費割合 `public-works-expenditure-ratio-pref-finance` (歳出に占める割合)、経常収支比率 `current-balance-ratio`
  - 財政力指数 `fiscal-strength-index-prefecture` (過去 3 年平均)、実質公債費比率 `real-public-debt-service-ratio` (2008〜・過去 3 年平均)、将来負担比率 `future-burden-ratio` (2011〜)
  - 地方交付税割合 `local-allocation-tax-ratio-pref-finance` (歳入に占める割合)、地方交付税 `local-allocation-tax-prefecture`
  - 面積 `total-area-excluding-northern-territories-and-takeshima` (2020, ha → km²)。人口密度 = 2020 総人口 ÷ 面積。
  - 県+市町村の土木費 `per-capita-public-works-expenditure-pref-municipal` は ③d のみ (土木費の重複範囲の確認)。市町村の普通建設事業費 `ordinary-construction-expense-municipal` は city 粒度で 2000 年度以降のみ、values.json も無いため 1990年代の県別合算はできない (未検証)。
- 複数年平均: 1990年代 = 1990〜99年度の 10 年、直近 = 2018〜22年度の 5 年、中間 = 2008〜22年度。理由は単年が災害・大型工事で揺れること (下の実測)。窓内の全年がそろう県だけを使う。
- 統計: ピアソン r、スピアマン ρ、フィッシャー z の 95% 区間、偏相関 (log 人口密度、残差法)、2 変数制御 (log 密度 + log 人口)。標本は 全47 / 東京除く46 / 東日本大震災の岩手・宮城・福島除く44 / 両方除く43。
- 多重比較: 4 仮説で 22 組の相関 × 4 標本を確かめた。有意水準による判定はせず、窓・標本・指標を変えても向きが揃うかで判定した。

## 実測の抜粋 (`analyze.mjs` の出力)

- 密度 (log) との相関 (47県): 財政力指数 +0.84 / 1人あたり建設費(直近) -0.75 / 同(1990年代) -0.76 / 面積あたり建設費 +0.62 / 経常収支比率 -0.02 / 土木費割合 -0.75 / 地方交付税割合 -0.81 / RPDS -0.25 / FBR -0.31。
- ②の年ごとの相関 (1990年代の1人あたり建設費 × その年度の指標, 47県): RPDS 2008〜2022 = 0.28 0.26 0.26 0.28 0.28 0.21 0.13 0.02 -0.05 -0.07 -0.04 -0.06 -0.08 -0.05 -0.02。FBR 2011〜2022 = -0.26 -0.25 -0.21 -0.14 -0.11 -0.08 -0.07 -0.05 -0.01 -0.02 0.00 0.03。
- ②の上位 10 県 (1990年代の1人あたり建設費) の RPDS 平均 11.31% / FBR 180.1%、下位 10 県は 12.10% / 203.3%。1位 島根 307.0千円 (RPDS 5.9% は低い方から2番目、東京 1.4%)、47位 神奈川 41.7千円 (RPDS 9.8%)。
- 単年の揺れ: 宮城県の1人あたり建設費は 2010年度 40.9 → 2011年度 101.6 千円 (約2.5倍)。県ごとの年次の最大/最小の中央値は 1990-99 で 1.62、2018-22 で 1.27。
- ①の単年確認 (OC/人 × FSI): 2012 -0.81 / 2016 -0.70 / 2019 -0.73 / 2022 -0.78 (47県)。

## 未検証・限界

- 県の決算だけ。市町村の道路・下水道が抜ける (市町村の普通建設事業費は 2000 年度以降・city 粒度のみで、県別の合算は未実施)。
- 1990年代の借金の指標 (実質公債費比率は 2008 年度〜、将来負担比率は 2011 年度〜) が無く、「建設→その後の返済負担」の時間差の経路は直接見ていない。県債の償還年限別残高が要る。
- RPDS・FBR は交付税算入額を差し引く指標。分子の内訳 (交付税措置のある地方債の割合) は見ていない。本文では [仮説] とした。
- 人口は同じ年の暦年値を年度に当てている (年度途中の人口は使っていない)。
- 偏相関は log 密度と log 人口の線形制御のみ。地形・産業構造 (可住地面積・豪雪・災害) は入れていない。

## 再現コマンド

```bash
mkdir -p /tmp/pw && cd /tmp/pw
# 1) 下の analyze.mjs を /tmp/pw/analyze.mjs に保存し実行 (R2 を読み取りのみ。キャッシュは /tmp/pw)
node analyze.mjs /tmp/pw </dev/null > analyze.out.txt
# 2) 下の build_figs.mjs を /tmp/pw/build_figs.mjs に保存し、図の data JSON を作る
mkdir -p out && node build_figs.mjs out </dev/null
# 3) 図: out/*.json を contents/blog/<slug>/data/ に置き source.json を添えて
npx tsx .claude/scripts/blog/generate-article-charts.ts --slug public-works-debt-burden-prefecture </dev/null
```

## 通した検査 (2026-12-17)

- `node .claude/scripts/lib/article-factual-check.mjs contents/blog/public-works-debt-burden-prefecture/article.md contents/blog/public-works-debt-burden-prefecture/data` → pass (blocker 0)。warning 2 件: 本文の -0.49 (面積あたり) と -0.09 (東京除く) は図の r (-0.05 / 0.78) とは別の計算で、本分析が出典。
- `node .claude/scripts/blog/quality-gate.mjs public-works-debt-burden-prefecture` → blocker 1 件のみ「4 型が決まらない」(上記の content-types.json の行。範囲外)。charCount 3706 / prosePerChart 1235 / callouts 3 / 内部リンク 6 (壊れ 0) / 表 0 / である調 0。
- `npm run content-types:check` → 上記 1 件のみ未決。

### analyze.mjs

```js
// 公共事業は無駄か: 4 仮説の判定。R2 の公開 values.json だけを読む (読み取り専用)。
// 実行: node analyze.mjs [cache-dir]   (cache-dir 省略時は /tmp/pw-cache)
import fs from "node:fs";
import path from "node:path";

const CACHE = process.argv[2] ?? "/tmp/pw-cache";
fs.mkdirSync(CACHE, { recursive: true });
const BASE = "https://storage.stats47.jp/app/stats";
const KEYS = [
  "ordinary-construction-expenses-prefecture", "public-works-expenses-prefecture",
  "fiscal-strength-index-prefecture", "current-balance-ratio", "real-public-debt-service-ratio",
  "future-burden-ratio", "local-allocation-tax-prefecture", "local-allocation-tax-ratio-pref-finance",
  "public-works-expenditure-ratio-pref-finance", "total-population",
  "total-area-excluding-northern-territories-and-takeshima", "per-capita-public-works-expenditure-pref-municipal",
];
async function load(k) {
  const f = path.join(CACHE, k + ".json");
  if (!fs.existsSync(f)) {
    const r = await fetch(`${BASE}/${k}/values.json`);
    if (!r.ok) throw new Error(k + " " + r.status);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  const rows = JSON.parse(fs.readFileSync(f, "utf8")).rows;
  const m = {}; // m[area][year]=value
  for (const x of rows) { (m[x.areaName] ??= {})[+x.yearCode] = x.value; }
  return m;
}
const D = {};
for (const k of KEYS) D[k] = await load(k);
const PREFS = Object.keys(D["total-population"]).filter(n => D["ordinary-construction-expenses-prefecture"][n]);

const yrs = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
// 複数年平均: 窓内の全年がそろう県だけ。足りなければ NaN
function avg(fn, years) { const v = years.map(fn); return v.some(x => x == null || !isFinite(x)) ? NaN : mean(v); }
const g = (k, p, y) => D[k][p]?.[y];
const AREA_KM2 = p => g("total-area-excluding-northern-territories-and-takeshima", p, 2020) / 100; // ha→km²
const AREA_YEAR = 2020;
const pop = (p, y) => g("total-population", p, y);

// 指標を 県→値 の Map で返す
function series(def, years) { const o = {}; for (const p of PREFS) o[p] = avg(y => def(p, y), years); return o; }
const ocPerCap = (p, y) => g("ordinary-construction-expenses-prefecture", p, y) / pop(p, y);          // 千円/人
const ocPerKm2 = (p, y) => g("ordinary-construction-expenses-prefecture", p, y) / AREA_KM2(p);          // 千円/km²
const density = p => pop(p, 2020) / AREA_KM2(p);

// 統計
function pearson(x, y) { const n = x.length, mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy); }
function rank(a) { const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rk; i = j + 1; } return r; }
const spearman = (x, y) => pearson(rank(x), rank(y));
function partial(x, y, z) { const rxy = pearson(x, y), rxz = pearson(x, z), ryz = pearson(y, z); return (rxy - rxz * ryz) / Math.sqrt((1 - rxz ** 2) * (1 - ryz ** 2)); }
// 2変数を制御する偏相関 (残差法)
function resid(y, Z) { // OLS 残差 (Z: 列配列の配列, 切片付き)
  const n = y.length, k = Z.length + 1; const X = Array.from({ length: n }, (_, i) => [1, ...Z.map(c => c[i])]);
  const XtX = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => X.reduce((s, r) => s + r[a] * r[b], 0)));
  const Xty = Array.from({ length: k }, (_, a) => X.reduce((s, r, i) => s + r[a] * y[i], 0));
  // gauss
  const A = XtX.map((r, i) => [...r, Xty[i]]);
  for (let i = 0; i < k; i++) { let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;[A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= k; c++) A[r][c] -= f * A[i][c]; } }
  const b = A.map((r, i) => r[k] / r[i]);
  return y.map((v, i) => v - X[i].reduce((s, xv, j) => s + xv * b[j], 0));
}
const partialMulti = (x, y, Z) => pearson(resid(x, Z), resid(y, Z));
function ci(r, n, k = 0) { const z = Math.atanh(r), se = 1 / Math.sqrt(n - 3 - k); return [Math.tanh(z - 1.96 * se), Math.tanh(z + 1.96 * se)]; }

const DISASTER = ["岩手県", "宮城県", "福島県"];
const sets = [
  ["全47", () => true],
  ["東京除く(46)", p => p !== "東京都"],
  ["岩宮福除く(44)", p => !DISASTER.includes(p)],
  ["東京・岩宮福除く(43)", p => p !== "東京都" && !DISASTER.includes(p)],
];
const log = Math.log;

function evalPair(label, xs, ys, { ctrl = true } = {}) {
  const out = [];
  for (const [sn, f] of sets) {
    const ps = PREFS.filter(p => f(p) && isFinite(xs[p]) && isFinite(ys[p]) && xs[p] > -1e18);
    const x = ps.map(p => xs[p]), y = ps.map(p => ys[p]);
    const r = pearson(x, y), rs = spearman(x, y), [lo, hi] = ci(r, ps.length);
    let pr = null, prl = null, prh = null;
    if (ctrl) { const z = ps.map(p => log(density(p))); pr = partial(x, y, z); [prl, prh] = ci(pr, ps.length, 1); }
    out.push({ set: sn, n: ps.length, r, lo, hi, rs, pr, prl, prh });
  }
  return { label, out };
}
const fmt = v => v == null ? "  -  " : (v >= 0 ? "+" : "") + v.toFixed(2);
function show(res) {
  console.log("\n## " + res.label);
  for (const o of res.out) console.log(`${o.set.padEnd(22)} n=${o.n} r=${fmt(o.r)} [${fmt(o.lo)},${fmt(o.hi)}] ρ=${fmt(o.rs)} 偏r(log密度)=${fmt(o.pr)} [${fmt(o.prl)},${fmt(o.prh)}]`);
}

const W = { recent: yrs(2018, 2022), mid: yrs(2008, 2022), nineties: yrs(1990, 1999), early2000: yrs(2000, 2007) };
const FSI = series((p, y) => g("fiscal-strength-index-prefecture", p, y), W.recent);
const OCpc_recent = series(ocPerCap, W.recent), OCkm_recent = series(ocPerKm2, W.recent);
const OCpc_mid = series(ocPerCap, W.mid), OCkm_mid = series(ocPerKm2, W.mid);
const OCpc_90 = series(ocPerCap, W.nineties), OCkm_90 = series(ocPerKm2, W.nineties);
const RPDS = series((p, y) => g("real-public-debt-service-ratio", p, y), W.recent);
const RPDS_early = series((p, y) => g("real-public-debt-service-ratio", p, y), yrs(2008, 2012));
const FBR = series((p, y) => g("future-burden-ratio", p, y), W.recent);
const FBR_early = series((p, y) => g("future-burden-ratio", p, y), yrs(2011, 2015));
const CBR = series((p, y) => g("current-balance-ratio", p, y), W.recent);
const PWR = series((p, y) => g("public-works-expenditure-ratio-pref-finance", p, y), W.recent);
const LATR = series((p, y) => g("local-allocation-tax-ratio-pref-finance", p, y), W.recent);
const PWpc = series((p, y) => g("public-works-expenses-prefecture", p, y) / pop(p, y), W.recent);
const PWpcAll = series((p, y) => g("per-capita-public-works-expenditure-pref-municipal", p, y), W.recent);
const LATpc = series((p, y) => g("local-allocation-tax-prefecture", p, y) / pop(p, y), W.recent);

const RES = [];
const add = r => { RES.push(r); show(r); };
console.log("# 基礎: 密度との相関 (全47)  log密度 vs FSI / OCpc / OCkm2 / CBR");
{ const z = PREFS.map(p => log(density(p)));
  for (const [n, s] of [["FSI(2018-22平均)", FSI], ["OC/人", OCpc_recent], ["OC/km²", OCkm_recent], ["CBR", CBR], ["土木費割合", PWR], ["地方交付税割合", LATR], ["RPDS", RPDS], ["FBR", FBR], ["OC/人 1990s", OCpc_90]])
    console.log(n.padEnd(18), "r(log密度)=", fmt(pearson(PREFS.map(p => s[p]), z))); }

console.log("\n===== 仮説① 1人あたり普通建設事業費 × 財政力指数 (期待: 負) =====");
add(evalPair("①a OC/人(2018-22平均) × FSI(2018-22平均)", OCpc_recent, FSI));
add(evalPair("①b OC/km²(2018-22平均) × FSI(2018-22平均)", OCkm_recent, FSI));
add(evalPair("①c OC/人(2008-22平均) × FSI(2008-22平均)", OCpc_mid, series((p, y) => g("fiscal-strength-index-prefecture", p, y), W.mid)));
add(evalPair("①d OC/人(1990-99平均) × FSI(1990-99平均)", OCpc_90, series((p, y) => g("fiscal-strength-index-prefecture", p, y), W.nineties)));
add(evalPair("①e 土木費(県)/人(2018-22平均) × FSI", PWpc, FSI));

console.log("\n===== 仮説② 1990年代OC × 今の公債・将来負担 (期待: 正) =====");
add(evalPair("②a OC/人(1990-99) × RPDS(2018-22)", OCpc_90, RPDS));
add(evalPair("②b OC/km²(1990-99) × RPDS(2018-22)", OCkm_90, RPDS));
add(evalPair("②c OC/人(1990-99) × FBR(2018-22)", OCpc_90, FBR));
add(evalPair("②d OC/km²(1990-99) × FBR(2018-22)", OCkm_90, FBR));
add(evalPair("②e OC/人(1990-99) × RPDS(2008-12: 最古の観測)", OCpc_90, RPDS_early));
add(evalPair("②f OC/人(1990-99) × FBR(2011-15: 最古の観測)", OCpc_90, FBR_early));
add(evalPair("②g 対照: OC/人(2018-22) × RPDS(2018-22) (同時期)", OCpc_recent, RPDS));
add(evalPair("②h 対照: OC/人(2000-07) × RPDS(2018-22)", series(ocPerCap, W.early2000), RPDS));

console.log("\n===== 仮説③ 経常収支比率 × 土木費の構成比 (期待: 負) =====");
add(evalPair("③a 土木費割合(2018-22) × CBR(2018-22)", PWR, CBR));
add(evalPair("③b 土木費割合(2008-22) × CBR(2008-22)", series((p, y) => g("public-works-expenditure-ratio-pref-finance", p, y), W.mid), series((p, y) => g("current-balance-ratio", p, y), W.mid)));
add(evalPair("③c 土木費割合(1990-99) × CBR(1990-99)", series((p, y) => g("public-works-expenditure-ratio-pref-finance", p, y), W.nineties), series((p, y) => g("current-balance-ratio", p, y), W.nineties)));
add(evalPair("③d 土木費(県+市町村)/人(2018-22) × CBR", PWpcAll, CBR));

console.log("\n===== 仮説④ 地方交付税依存 × 普通建設事業費 (期待: 正) =====");
add(evalPair("④a 地方交付税割合(2018-22) × OC/人(2018-22)", LATR, OCpc_recent));
add(evalPair("④b 地方交付税割合(2018-22) × OC/km²(2018-22)", LATR, OCkm_recent));
add(evalPair("④c 地方交付税/人(2018-22) × OC/人(2018-22)", LATpc, OCpc_recent));
add(evalPair("④d 地方交付税割合(1990-99) × OC/人(1990-99)", series((p, y) => g("local-allocation-tax-ratio-pref-finance", p, y), W.nineties), OCpc_90));
add(evalPair("④e 地方交付税割合(2008-22) × OC/人(2008-22)", series((p, y) => g("local-allocation-tax-ratio-pref-finance", p, y), W.mid), OCpc_mid));

// 追加: ①④の人口密度＋FSI を同時に制御した偏相関 (④: 交付税割合と OC/人 を log密度 と FSI で制御)
console.log("\n===== 追加: 二変数制御 =====");
{ const ps = PREFS.filter(p => isFinite(LATR[p]) && isFinite(OCpc_recent[p]));
  const x = ps.map(p => LATR[p]), y = ps.map(p => OCpc_recent[p]); const Z = [ps.map(p => log(density(p)))];
  console.log("④a 偏r(log密度):", fmt(partialMulti(x, y, Z)), "n=", ps.length);
  const ps2 = ps.filter(p => p !== "東京都" && !DISASTER.includes(p));
  const Z2 = [ps2.map(p => log(density(p)))];
  console.log("④a 東京・岩宮福除く 偏r(log密度):", fmt(partialMulti(ps2.map(p => LATR[p]), ps2.map(p => OCpc_recent[p]), Z2)), "n=", ps2.length); }
{ // FSI の 3 年平均 (算定に過去3年を使う) ため 1 年の窓でも確認
  for (const y of [2012, 2016, 2019, 2022]) { const a = series((p) => ocPerCap(p, y), [y]), b = series((p) => g("fiscal-strength-index-prefecture", p, y), [y]);
    const ps = PREFS.filter(p => isFinite(a[p]) && isFinite(b[p]));
    console.log(`①単年 ${y}: r=${fmt(pearson(ps.map(p => a[p]), ps.map(p => b[p])))} n=${ps.length}`); } }


console.log("\n===== 追加: ②の年ごとの確認 (1990年代OC/人 × 各年のRPDS・FBR, 全47 / 東京・岩宮福除く43) =====");
{ const all = PREFS, ex = PREFS.filter(p => p !== "東京都" && !DISASTER.includes(p));
  for (const [lab, key, ys] of [["RPDS", "real-public-debt-service-ratio", yrs(2008, 2022)], ["FBR", "future-burden-ratio", yrs(2011, 2022)]])
    for (const y of ys) { const out = [];
      for (const set of [all, ex]) { const ps = set.filter(p => isFinite(OCpc_90[p]) && g(key, p, y) != null); out.push(fmt(pearson(ps.map(p => OCpc_90[p]), ps.map(p => g(key, p, y))))); }
      console.log(`${lab} ${y}: 47県 r=${out[0]} / 43県 r=${out[1]}`); } }

console.log("\n===== 追加: 密度に加え 人口規模(log人口)も制御 (log密度+log人口 の2変数制御) =====");
{ for (const [lab, xs, ys] of [["①a OC/人×FSI", OCpc_recent, FSI], ["②a OC/人90s×RPDS", OCpc_90, RPDS], ["②c OC/人90s×FBR", OCpc_90, FBR], ["③a 土木費割合×CBR", PWR, CBR], ["④a 交付税割合×OC/人", LATR, OCpc_recent]])
    for (const [sn, f] of sets) { const ps = PREFS.filter(p => f(p) && isFinite(xs[p]) && isFinite(ys[p]));
      const Z = [ps.map(p => log(density(p))), ps.map(p => log(pop(p, 2020)))];
      const pr = partialMulti(ps.map(p => xs[p]), ps.map(p => ys[p]), Z); const [lo, hi] = ci(pr, ps.length, 2);
      console.log(`${lab} ${sn} n=${ps.length} 偏r(log密度,log人口)=${fmt(pr)} [${fmt(lo)},${fmt(hi)}]`); } }

console.log("\n===== 追加: 1990年代OC/人 上位・下位5 と RPDS/FBR(2018-22) =====");
{ const ps = PREFS.filter(p => isFinite(OCpc_90[p])).sort((a, b) => OCpc_90[b] - OCpc_90[a]);
  const row = p => `${p} OC/人90s=${OCpc_90[p].toFixed(1)}千円 RPDS=${RPDS[p].toFixed(1)}% FBR=${FBR[p].toFixed(1)}% 密度=${density(p).toFixed(0)}`;
  console.log("上位5:"); ps.slice(0, 5).forEach(p => console.log("  " + row(p))); console.log("下位5:"); ps.slice(-5).forEach(p => console.log("  " + row(p)));
  const top10 = ps.slice(0, 10), bot10 = ps.slice(-10);
  console.log("上位10 平均 RPDS/FBR:", mean(top10.map(p => RPDS[p])).toFixed(2), mean(top10.map(p => FBR[p])).toFixed(1), " 下位10:", mean(bot10.map(p => RPDS[p])).toFixed(2), mean(bot10.map(p => FBR[p])).toFixed(1)); }

console.log("\n===== 追加: 単年では災害・大型工事で揺れる (複数年平均を使う理由) =====");
{ for (const p of ["宮城県", "岩手県", "福島県"]) console.log(p, [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2020].map(y => `${y}:${ocPerCap(p, y).toFixed(1)}`).join(" "));
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  for (const [lab, ys] of [["1990-99", yrs(1990, 1999)], ["2018-22", yrs(2018, 2022)]]) {
    const r = PREFS.map(p => { const v = ys.map(y => ocPerCap(p, y)); return Math.max(...v) / Math.min(...v); });
    console.log(`${lab} 年次の最大/最小 (県ごと) の中央値: ${med(r).toFixed(2)} 最大: ${Math.max(...r).toFixed(2)}`); } }
fs.writeFileSync(path.join(CACHE, "results.json"), JSON.stringify(RES, null, 1));
// 補助出力: 図のためのデータ
const dump = { OCpc_90, OCkm_90, RPDS, FBR, OCpc_recent, FSI, CBR, PWR, LATR, density: Object.fromEntries(PREFS.map(p => [p, density(p)])) };
fs.writeFileSync(path.join(CACHE, "dump.json"), JSON.stringify(dump));
```

### build_figs.mjs

```js
import fs from "node:fs";
const OUT = process.argv[2];
const dump = JSON.parse(fs.readFileSync("dump.json", "utf8"));
const res = JSON.parse(fs.readFileSync("results.json", "utf8"));
const codes = {}; // areaCode from R2 file
const rows = JSON.parse(fs.readFileSync("ordinary-construction-expenses-prefecture.json","utf8")).rows;
for (const r of rows) codes[r.areaName] = r.areaCode.slice(0,2);
const prefs = Object.keys(dump.OCpc_90);
const r1 = v => Math.round(v * 10) / 10;
const pearson = (x, y) => { const n=x.length,mx=x.reduce((a,b)=>a+b)/n,my=y.reduce((a,b)=>a+b)/n; let a=0,b=0,c=0; for(let i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)**2;c+=(y[i]-my)**2;} return a/Math.sqrt(b*c); };
function scatter(name, title, xl, xu, yl, yu, X, Y, year, meta) {
  const points = prefs.map(p => ({ label: p, code: codes[p], x: r1(X[p]), y: r1(Y[p]) }));
  const r = pearson(points.map(p=>p.x), points.map(p=>p.y));
  const json = { chartType: "scatter", title, xLabel: xl, xUnit: xu, yLabel: yl, yUnit: yu, points, year, pearsonR: Math.round(r*100)/100 };
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(json, null, 2));
  console.log(name, points.length, "r=", r.toFixed(4));
}
scatter("oc90-rpds-scatter", "1990年代の普通建設事業費と今の実質公債費比率", "90年代平均の1人あたり普通建設事業費", "千円", "2018〜22年度平均の実質公債費比率", "％", dump.OCpc_90, dump.RPDS, "x:1990-1999/y:2018-2022");
scatter("latr-oc-scatter", "地方交付税への依存と1人あたり普通建設事業費", "2018〜22年度平均の地方交付税割合", "％", "2018〜22年度平均の1人あたり普通建設事業費", "千円", dump.LATR, dump.OCpc_recent, "2018-2022");
// 年ごとの相関係数 (1990年代OC/人 × その年の指標)
function byYear(file) { const m = {}; for (const r of JSON.parse(fs.readFileSync(file, "utf8")).rows) (m[r.yearCode] ??= {})[r.areaName] = r.value; return m; }
function rSeries(file, y0, y1) { const m = byYear(file); const out = [];
  for (let y = y0; y <= y1; y++) { const v = m[y]; out.push({ year: y, value: Math.round(pearson(prefs.map(p => dump.OCpc_90[p]), prefs.map(p => v[p])) * 100) / 100 }); } return out; }
const series = [
  { label: "実質公債費比率（2008〜2022年度）", color: "#c62828", data: rSeries("real-public-debt-service-ratio.json", 2008, 2022) },
  { label: "将来負担比率（2011〜2022年度）", color: "#1565c0", data: rSeries("future-burden-ratio.json", 2011, 2022) },
];
fs.writeFileSync(`${OUT}/oc90-r-by-year-timeseries.json`, JSON.stringify({ title: "1990年代の建設費と各年の借金の重さの相関係数", unit: "相関係数 r", xLabel: "年度", series }, null, 2));
console.log(JSON.stringify(series.map(s => s.data.map(d => d.value))));
```
