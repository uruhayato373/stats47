// 統計表を探す: node tools/search.mjs <キーワード> [--pref] [--limit 20]
// --pref を付けると都道府県別に集計された表だけに絞る。
import { PRELIMINARY, asArray, callEstat, fail, parseArgs, tableName } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const keyword = positional.join(" ");
if (!keyword) fail("キーワードを指定してください。例: node tools/search.mjs 人口推計 --pref");
const limit = Number(options.limit ?? 20);

const params = { searchWord: keyword, limit: String(limit) };
if (options.pref) params.collectArea = "2";
const { root, empty } = await callEstat("getStatsList", params);
if (empty) { console.log(`「${keyword}」に当たる統計表はありませんでした。言葉を短くするか、--pref を外して試してください。`); process.exit(0); }

const tables = asArray(root.DATALIST_INF.TABLE_INF);
console.log(`該当 ${root.DATALIST_INF.NUMBER} 件のうち ${tables.length} 件を表示`);
console.log(["統計表ID", "統計名", "集計名", "表題", "調査年月", "公開日", "確定前"].join("\t"));
for (const t of tables) {
  const title = typeof t.TITLE === "object" ? t.TITLE.$ : t.TITLE;
  const stat = typeof t.STAT_NAME === "object" ? t.STAT_NAME.$ : t.STAT_NAME;
  const spec = tableName(t);
  console.log([t["@id"], stat, spec, title, String(t.SURVEY_DATE) === "0" ? "複数年" : t.SURVEY_DATE, t.OPEN_DATE, PRELIMINARY.test(spec) ? "速報など" : ""].join("\t"));
}
