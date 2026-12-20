// ページ別金額を公開 Git や Actions のログに書かない。元の週次集計に対応する版だけ読む。
import { createHash } from 'node:crypto';
import { R2_PRIVATE_BUCKET } from '../../../types/mirror/site-config.cjs';
import { createR2Store } from '../../../r2-storage/src/lib/clients/private-r2-store.mjs';
import { resolvePeriods } from './periods.mjs';
import { measuredNumber } from './decision-report.mjs';

function identity(week, snapshot) {
  if (!/^\d{4}-W\d{2}$/.test(week) || !snapshot?.length)
    throw Error('掲載面の記録なし');
  const { periodStart, periodEnd } = resolvePeriods({
    source: 'adsense',
    week,
  }).finalized7d;
  const hash = createHash('sha256')
    .update(snapshot.toString().replaceAll('\r\n', '\n'))
    .digest('hex');
  return {
    week,
    periodStart,
    periodEnd,
    hash,
    currency: 'JPY',
    source: 'ga4',
    version: 2,
  };
}
const key = ({ week, hash }) =>
  'metrics/page-revenue/v2/' + week + '/' + hash + '.json';
function storage() {
  if (
    !process.env.R2_ACCESS_KEY_ID ||
    !process.env.R2_SECRET_ACCESS_KEY ||
    !process.env.R2_S3_ENDPOINT
  )
    throw Error('非公開R2の接続設定を確認');
  return createR2Store({ bucket: R2_PRIVATE_BUCKET });
}

export async function readPageRevenue(week, snapshot, store = storage()) {
  const meta = identity(week, snapshot);
  const bytes = await store.get(key(meta));
  if (!bytes) return [];
  const doc = JSON.parse(bytes.toString('utf8'));
  const ids = new Set();
  if (
    Object.keys(meta).some((k) => meta[k] !== doc[k]) ||
    !Array.isArray(doc.rows) ||
    doc.rows.length !== doc.count ||
    !doc.count
  )
    throw Error('掲載実績の取得週・期間・件数を確認');
  for (const r of doc.rows) {
    if (
      r.week !== week ||
      !r.page_id ||
      ids.has(r.page_id) ||
      !Number.isSafeInteger(r.page_views) ||
      !Number.isSafeInteger(r.ad_impressions) ||
      [r.page_views, r.ad_impressions, r.revenue_yen].some(
        (x) => measuredNumber(x) == null
      )
    )
      throw Error('掲載実績の重複・欠測');
    ids.add(r.page_id);
  }
  return doc.rows;
}

export async function savePageRevenue(week, snapshot, rows, store = storage()) {
  const meta = identity(week, snapshot);
  if (!rows.length) throw Error('公開索引との一致なし');
  const bytes = Buffer.from(
    JSON.stringify({ ...meta, count: rows.length, rows })
  );
  await store.put(key(meta), bytes);
  if (!(await store.get(key(meta)))?.equals(bytes))
    throw Error('掲載実績の保存照合に失敗');
}
