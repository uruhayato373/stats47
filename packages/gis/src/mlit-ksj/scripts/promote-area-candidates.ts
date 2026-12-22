/**
 * 原典照合を通った候補だけを台帳 data/geo/source-pages/pages.json の rollout.repairs へ昇格する。R2 へは書かない。
 *
 * 使い方: npx tsx packages/gis/src/mlit-ksj/scripts/promote-area-candidates.ts --dir <作業dir> --id <ID> [--write]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { datasetPath } from '../../../../../config/datasets.mjs';
import {
  mergeAreaCandidates,
  type AreaCandidate,
  type AreaRepair,
} from '../area-candidates';

const { values } = parseArgs({
  options: {
    dir: { type: 'string' },
    id: { type: 'string' },
    write: { type: 'boolean' },
  },
});
const { dir, id } = values;
if (!dir || !id) throw Error('--dir と --id が必要です');
const ledger = resolve(
  __dirname,
  '../../../../..',
  datasetPath('geo.source-pages')
);
const data = JSON.parse(readFileSync(ledger, 'utf8')) as {
  pages: {
    dataId: string;
    version: string;
    rollout: { geometry: string; repairVersion?: string; repairs?: AreaRepair[] };
  }[];
};
const page = data.pages.find((p) => p.dataId === id);
if (!page) throw Error('台帳に無い種類です ' + id);
const source = join(dir, 'candidates', id);
if (!existsSync(source)) throw Error('候補がありません ' + source);
const candidates = readdirSync(source)
  .filter((f) => f.endsWith('.json') && f !== 'failures.json')
  .map((f) => JSON.parse(readFileSync(join(source, f), 'utf8')) as AreaCandidate);
const before = page.rollout.repairs ?? [];
const repairs = mergeAreaCandidates(id, page.version, before, candidates);
const count = (rows: AreaRepair[]) => rows.reduce((n, r) => n + r.files.length, 0);
page.rollout.geometry = 'repair';
page.rollout.repairVersion = page.version;
page.rollout.repairs = repairs;
// 区画は 1 行に 1 件で書く。字下げ付きだと A31a の全国 1,800 件で 1 MiB を超え、repo hygiene の LARGE_FILE に掛かる
const text = JSON.stringify(data, null, 2).replace(
  /\{\n\s+"file": ("[^"]+"),\n\s+"hash": ("[^"]+"),\n\s+"bytes": (\d+)\n\s+\}/g,
  '{ "file": $1, "hash": $2, "bytes": $3 }'
);
if (values.write) writeFileSync(ledger, text + '\n');
console.log(
  `${values.write ? 'PROMOTED' : 'DRY-RUN'} ${id} files ${count(before)} -> ${count(repairs)}`
);
