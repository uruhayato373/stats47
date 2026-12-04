// 統計表を探す: node tools/search.mjs <キーワード> [--pref] [--limit 30]
// 表示は公開日の新しい順。--pref は e-Stat が「都道府県で集計」と登録した表だけに絞る。
// 都道府県の行を持つ表でも「全国」と登録されているもの (人口推計の年次表・国勢調査など) が多いので、まず --pref なしで探す。
import { PRELIMINARY, asArray, callEstat, fail, parseArgs, tableName } from "./estat.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const keyword = positional.join(" ");
if (!keyword) fail("キーワードを指定してください。例: node tools/search.mjs 人口推計 都道府県");
const limit = Number(options.limit ?? 30);

const params = { searchWord: keyword, limit: String(limit) };
if (options.pref) params.collectArea = "2";
const { root, empty } = await callEstat("getStatsList", params);
if (empty) { console.log(`「${keyword}」に当たる統計表はありませんでした。言葉を短くするか、--pref を外して試してください。`); process.exit(0); }

const tables = asArray(root.DATALIST_INF.TABLE_INF).sort((a, b) => String(b.OPEN_DATE).localeCompare(String(a.OPEN_DATE)));
console.log(`該当 ${root.DATALIST_INF.NUMBER} 件のうち ${tables.length} 件を、公開日の新しい順に表示`);
if (Number(root.DATALIST_INF.NUMBER) > tables.length) console.log(`(表示していない表がある。新しい年が見当たらなければ --limit を増やすか、言葉を足して絞る)`);
console.log(["統計表ID", "統計名", "集計名", "表題", "調査年月", "公開日", "確定前"].join("\t"));
for (const t of tables) {
  const title = typeof t.TITLE === "object" ? t.TITLE.$ : t.TITLE;
  const stat = typeof t.STAT_NAME === "object" ? t.STAT_NAME.$ : t.STAT_NAME;
  const spec = tableName(t);
  console.log([t["@id"], stat, spec, title, String(t.SURVEY_DATE) === "0" ? "複数年" : t.SURVEY_DATE, t.OPEN_DATE, PRELIMINARY.test(spec) ? "速報など" : ""].join("\t"));
}
