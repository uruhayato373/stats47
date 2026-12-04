// CSV を値の大きい順に並べる: node tools/rank.mjs <CSVのパス> [--top 10] [--bottom 5] [--asc] [--focus 島根県 --around 3]
// --focus を付けると、その地域と前後 --around 件 (既定 3) を出し、全国との差も出す (途中の順位を数えさせないため)。
// tools/fetch-csv.mjs か tools/calc.mjs が書いた CSV を読む。都道府県 (5 桁コード) の列を自動で見つける。
// 全国 (00000 か名前が「全国」) は順位に入れず、参考として最後に出す。同じ値は同じ順位にする。1 位と最下位の比も計算して出す (暗算させないため)。
import { fail, isNational, parseArgs, readRegionCsv, tidy } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
if (!positional[0]) fail("CSV のパスを指定してください。例: node tools/rank.mjs output/population-2020.csv --top 10 --bottom 5");
const rows = readRegionCsv(positional[0]);

const national = rows.find(isNational);
const regional = rows.filter((r) => !isNational(r));
const items = regional.filter((r) => r.value !== null).map((r) => ({ name: r.name, value: r.value }));
const skipped = regional.length - items.length;
const dir = options.asc ? 1 : -1;
items.sort((a, b) => dir * (a.value - b.value));
items.forEach((it, i) => { it.rank = i > 0 && it.value === items[i - 1].value ? items[i - 1].rank : i + 1; });

const top = Number(options.top ?? 10);
const bottom = Number(options.bottom ?? 5);
const unit = rows[0].unit ?? "";
console.log(`順位\t地域\t値 (${unit})`);
let shown = items.length <= top + bottom ? items : [...items.slice(0, top), null, ...items.slice(-bottom)];
let focused = null;
if (options.focus) {
  const at = items.findIndex((it) => it.name === options.focus);
  if (at < 0) fail(`「${options.focus}」が CSV にありません (数値でない値で除かれた可能性もある)。地域の名前を CSV の表記どおりに指定してください。`);
  focused = items[at];
  const around = Number(options.around ?? 3);
  const from = Math.max(0, at - around);
  const to = Math.min(items.length, at + around + 1);
  shown = [...(from > 0 ? [null] : []), ...items.slice(from, to), ...(to < items.length ? [null] : [])];
  console.log(`${options.focus}: ${items.length} 地域中 ${focused.rank} 位`);
}
for (const it of shown) console.log(it ? `${it.rank}\t${it.name}\t${it.value.toLocaleString("ja-JP")}` : "…\t(中略)\t");
const first = items[0], last = items[items.length - 1];
if (last.value !== 0) console.log(`\n${first.name} は ${last.name} の ${(first.value / last.value).toFixed(2)} 倍 (${first.value} ÷ ${last.value})`);
console.log(`対象 ${items.length} 地域${skipped ? `、数値でない値で除いた ${skipped} 地域` : ""}`);
const reprinted = items.filter((it) => it.name.includes("再掲")).length;
if (reprinted) console.log(`注意: 「再掲」の行 (指定都市など) が ${reprinted} 件、都道府県と混ざって並んでいます。都道府県だけの順位として答えに使わない。`);
if (national && national.value !== null) {
  console.log(`参考 (順位に含めない): ${national.name} ${national.value.toLocaleString("ja-JP")}`);
  if (focused) console.log(`${focused.name} と${national.name}の差: ${tidy(focused.value - national.value)} (${focused.value} − ${national.value})`);
}
