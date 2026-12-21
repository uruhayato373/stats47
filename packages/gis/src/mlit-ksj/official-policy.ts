import data from '../../../../data/geo/ksj/official-policy.json';
import { GIS_DATASETS_BY_ID } from './datasets';
import type { KsjLicense } from './types';

export type KsjOfficialPolicy = {
  license: KsjLicense;
  publicR2Eligible: boolean;
  decision: 'acquire' | 'license-review' | 'local-only';
  verifiedAt: string;
  verifiedFrom: string;
};

function makePolicy(
  license: KsjLicense,
  decision: KsjOfficialPolicy['decision']
): KsjOfficialPolicy {
  return {
    license,
    publicR2Eligible: decision === 'acquire',
    decision,
    verifiedAt: data.verifiedAt,
    verifiedFrom: data.verifiedFrom,
  };
}

/** 記録の正本は台帳 `geo.ksj-official-policy` (data/geo/ksj/official-policy.json)。ここは導出して export するだけ */
export const UNREGISTERED_KSJ_OFFICIAL_POLICY = new Map<string, KsjOfficialPolicy>(
  Object.entries(data.policies).map(([dataId, p]) => {
    const license = 'license' in p ? p.license : GIS_DATASETS_BY_ID.get(dataId)?.license;
    if (!license) throw Error('取得対象の利用条件が未登録です ' + dataId);
    return [dataId, makePolicy(license as KsjLicense, p.decision as KsjOfficialPolicy['decision'])] as const;
  })
);

export const EXPECTED_UNREGISTERED_POLICY_COUNT = 85;
export const EXPECTED_PUBLIC_ACQUISITION_COUNT = 29;

/**
 * 2026-08-30 時点の公式最新版について、取得選択規則を適用したアーカイブ数。
 * R2 の manifest.json 数と一致したときだけ取得完了と判定する。
 */
export const PUBLIC_KSJ_EXPECTED_ARCHIVE_COUNTS = new Map<string, number>(
  Object.entries(data.expectedArchiveCounts)
);

/**
 * 公開取得 (acquire-public-ksj) の対象 = 取得してよい判定で、期待アーカイブ数を持つもの。
 * 別の pipeline で取り込み済みの入力 (mesh1000r6) は利用条件の記録だけを持ち、ここには入らない。
 */
export const PUBLIC_KSJ_ACQUISITION_IDS: readonly string[] = [...UNREGISTERED_KSJ_OFFICIAL_POLICY]
  .filter(([dataId, p]) => p.decision === 'acquire' && PUBLIC_KSJ_EXPECTED_ARCHIVE_COUNTS.has(dataId))
  .map(([dataId]) => dataId);
