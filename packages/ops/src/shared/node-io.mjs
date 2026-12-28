// 各スクリプトが自前で書いていた小さい関数の置き場 (2026-12-25 CODE-HELPERS-FOLLOWUP-01)。
// 引数は node:util の parseArgs、CSV は csv-parse/sync を使い、ここに自作を足さない。
// 依存を入れない CI の job からも読むので、Node の標準だけを使う。
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

/** @param {string | Uint8Array} data @returns {string} 16 進の SHA-256 */
export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/**
 * JSON を読む。ファイルが無い・壊れているときは止まる。無くてよいファイルは、呼ぶ側で有無を確かめる。
 * @param {string} file
 * @returns {any}
 */
export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
