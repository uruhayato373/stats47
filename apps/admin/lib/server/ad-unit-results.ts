import 'server-only';
import { cache } from 'react';
import {
  adWindow,
  measuredNumber,
} from '@stats47/ops/metrics/decision-report.mjs';
import { datasetDir } from '../../../../config/datasets.mjs';
import { readCsv, readJson, wrap } from './state-io';

type Unit = {
  impressions: number | null;
  earnings: number | null;
  visibility: number | null;
};

// 同一枠が複数の画面に写っていても、各画像の収益とはみなさない。
export function unitIndex(rows: Record<string, number | string>[]) {
  const result = new Map<string, Unit | null>();
  for (const r of rows) {
    if (r.match_status !== 'matched' || !r.code_slot) continue;
    const id = String(r.code_slot);
    const rate = measuredNumber(r.viewability);
    result.set(
      id,
      result.has(id)
        ? null
        : {
            impressions: measuredNumber(r.impressions),
            earnings: measuredNumber(r.earnings),
            visibility: rate != null && rate <= 1 ? rate * 100 : null,
          }
    );
  }
  return result;
}

export const unitResults = cache(() =>
  wrap(() => {
    const dir = datasetDir('adsense.reports');
    const week = readCsv(dir + '/history.csv')
      .map((r) => String(r.week))
      .sort()
      .at(-1);
    if (!week) throw Error('AdSenseの記録なし');
    const manifest = readJson(
      datasetDir('adsense.snapshots') + '/' + week + '/manifest.json'
    );
    const records = adWindow(
      readCsv(dir + '/history-units.csv'),
      manifest,
      week,
      'units'
    );
    return { week, units: unitIndex(records) };
  })
);
