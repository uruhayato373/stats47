// @ts-check
/**
 * 週次の計測 CSV を、1 ファイルの大きさの上限 (check-repo-hygiene の 1 MiB) の内側に分けて書き、つないで読む。
 *
 * `pages.csv` が大きい週は `pages.csv`・`pages.part2.csv`・`pages.part3.csv` … になる。行は 1 つも捨てず、各ファイルに見出し行を持つ。
 * 読む側は 1 冊目のパスを渡すだけでよい (分かれていない週もそのまま読める)。1 冊目だけを直接読むと後ろの行を黙って落とす。
 */
const fs = require("node:fs");

/** 1 冊の大きさの上限 (バイト)。検査の上限 1,048,576 より小さく取る */
const MAX_PART_BYTES = 900_000;

/**
 * @param {string} path
 * @param {number} n
 */
const partPath = (path, n) => (n === 1 ? path : path.replace(/\.csv$/, `.part${n}.csv`));

/**
 * 引用符の中の改行で切らないように行へ分ける。
 * @param {string} text
 */
function splitRecords(text) {
  const records = [];
  let start = 0;
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"') quoted = !quoted;
    else if (text[i] === "\n" && !quoted) {
      records.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < text.length) records.push(text.slice(start));
  return records;
}

/**
 * CSV を書く。上限を超えたら続きを .partN.csv に分け、前の取得が残した余りの分冊は消す。
 * @param {string} path 1 冊目のパス (.csv)
 * @param {string} text 見出し行を含む CSV 全体
 * @param {number} [maxBytes]
 * @returns {string[]} 書いたパス
 */
function writeCsvParts(path, text, maxBytes = MAX_PART_BYTES) {
  if (!path.endsWith(".csv")) throw new Error(`CSV のパスではない: ${path}`);
  const [header = "", ...records] = splitRecords(text);
  const parts = [[header]];
  let size = Buffer.byteLength(header);
  for (const record of records) {
    const bytes = Buffer.byteLength(record);
    if (size + bytes > maxBytes && parts[parts.length - 1].length > 1) {
      parts.push([header]);
      size = Buffer.byteLength(header);
    }
    parts[parts.length - 1].push(record);
    size += bytes;
  }
  const written = parts.map((part, i) => {
    fs.writeFileSync(partPath(path, i + 1), part.join(""));
    return partPath(path, i + 1);
  });
  for (let n = parts.length + 1; fs.existsSync(partPath(path, n)); n++) fs.rmSync(partPath(path, n));
  return written;
}

/**
 * CSV を分冊までつないで読む。1 冊目が無ければ readFileSync と同じく例外になる。
 * @param {string} path 1 冊目のパス (.csv)
 * @returns {string}
 */
function readCsvParts(path) {
  let text = fs.readFileSync(path, "utf8");
  if (!path.endsWith(".csv")) return text;
  for (let n = 2; fs.existsSync(partPath(path, n)); n++) {
    const [header, ...records] = splitRecords(fs.readFileSync(partPath(path, n), "utf8"));
    if (header.trim() !== splitRecords(text)[0].trim()) throw new Error(`分冊の見出しが違う: ${partPath(path, n)}`);
    text = (text.endsWith("\n") ? text : `${text}\n`) + records.join("");
  }
  return text;
}

module.exports = { MAX_PART_BYTES, readCsvParts, writeCsvParts };
