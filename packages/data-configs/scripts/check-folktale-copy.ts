/**
 * check-folktale-copy — 昔話と伝説のあらすじが、参考にした文章を写していないかを確かめるローカル検査。
 *
 * あらすじ (data/areas/editorial/<code>.json の folktales[].summary) と、比べる文章のファイル
 * (『47都道府県・民話百科』の OCR 全文・あらすじを書くときに読んだ出典ページの本文) を比べ、
 * 空白と句読点を除いて 13 字以上続けて一致する箇所があれば止める (exit 1)。
 * 比べる文章はリポジトリに入れない (OCR は source vault から一時領域へ復元して渡す) ので CI では走らせない。
 * 固有名詞 (題名・地名) は一致しても 13 字に届かない前提で、届く場合は一致箇所を見て判断する。
 *
 * 使い方:
 *   npx tsx packages/data-configs/scripts/check-folktale-copy.ts --codes 03000,... <比べる文章のファイル>...
 *
 * 規約: `.claude/rules/area-databook-standards.md` §5 / 仕様書 docs/02_実装計画/46 §4.5
 */
import { readFileSync } from "node:fs";

import { AREA_EDITORIALS } from "../src/area-databook";

const MIN_MATCH = 13;

function normalize(text: string): string {
  return text.replace(/[\s、。，．・「」『』（）()〔〕［］【】！？!?…―ー\-:：;；"'“”‘’]/g, "");
}

const args = process.argv.slice(2);
const codesIdx = args.indexOf("--codes");
const codes = codesIdx >= 0 ? args[codesIdx + 1].split(",") : Object.keys(AREA_EDITORIALS);
const files = args.filter((a, i) => a !== "--codes" && i !== codesIdx + 1);
if (files.length === 0) {
  console.error("比べる文章のファイルを 1 つ以上渡してください");
  process.exit(2);
}
const corpus = files.map((f) => ({ file: f, text: normalize(readFileSync(f, "utf8")) }));

let hits = 0;
let checked = 0;
for (const code of codes) {
  const ed = AREA_EDITORIALS[code];
  for (const tale of ed?.folktales ?? []) {
    checked += 1;
    const s = normalize(tale.summary);
    for (const { file, text } of corpus) {
      for (let i = 0; i + MIN_MATCH <= s.length; i += 1) {
        const piece = s.slice(i, i + MIN_MATCH);
        if (!text.includes(piece)) continue;
        let end = i + MIN_MATCH;
        while (end < s.length && text.includes(s.slice(i, end + 1))) end += 1;
        console.log(`❌ ${code}/${tale.slug}: 「${s.slice(i, end)}」(${end - i} 字) が ${file} と一致`);
        hits += 1;
        i = end - 1;
      }
    }
  }
}
console.log(`写し取り検査: あらすじ ${checked} 件 / 比べた文章 ${files.length} 件 / 一致 ${hits} 箇所`);
process.exit(hits > 0 ? 1 : 0);
