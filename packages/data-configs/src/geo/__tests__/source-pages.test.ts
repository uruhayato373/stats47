import { describe, expect, it } from 'vitest';

import pagesLedger from '../../../../../data/geo/source-pages/pages.json';
import { KSJ_ATTRIBUTE_LEDGER_FILES } from '../ksj-attribute-ledger-files';
import { findGeoSourcePage, GEO_SOURCE_PAGES } from '../source-pages';

// 台帳 geo.source-pages の並びは公開と監査の順 (export-geo-source-catalog.ts・geo-source-properties.test.ts が頼る)
const EXPECTED_ORDER = [
  'G04-a@11',
  'L01@26',
  'L02@25',
  'L03-a@21',
  'W09@05',
  'A45@19',
  'A54@23',
  'G04-c@11',
  'G04-d@11',
  'G08@15',
  'L03-b@21',
  'L03-b-c@21',
  'L03-b-u@21',
  'A16@20',
  'A17@17',
  'A22@16',
  'A31b@25',
  'A38@20',
  'N03@20250101',
  'A03@03',
  'A09@18',
  'A18@16',
  'A19@17',
  'A23@16',
  'A24@16',
  'A25@16',
  'A30a5@11',
  'A31a@24',
  'A42@18',
  'A43@18',
  'A44@18',
  'A51@24',
  'A52@23',
  'A53@24',
  'A55@24',
  'P04@20',
  'P05@22',
  'P11@22',
  'P29@23',
  'P36@23',
  'C28@07',
  'N02@25',
  'N07@22',
  'S12@25',
  'N08@21',
  'S05-d@18',
  'S10a@16',
  'mesh1000r6@24',
  'm250r6@24',
  'm500r6@24',
];

describe('Geo原典ページの台帳 (geo.source-pages) と読み込み口', () => {
  it('50件を台帳の並びのまま出す', () => {
    expect(GEO_SOURCE_PAGES).toHaveLength(50);
    expect(GEO_SOURCE_PAGES.map((page) => `${page.dataId}@${page.version}`)).toEqual(EXPECTED_ORDER);
  });

  it('dataIdと版が一致するページだけを引く', () => {
    for (const page of GEO_SOURCE_PAGES) {
      expect(findGeoSourcePage(page.dataId, page.version)).toBe(page);
    }
    expect(findGeoSourcePage('L01')).toBeUndefined();
    expect(findGeoSourcePage('L01', '0')).toBeUndefined();
  });

  it('どのページも属性と確認日を持つ', () => {
    for (const page of GEO_SOURCE_PAGES) {
      expect(page.fields.length, page.dataId).toBeGreaterThan(0);
      expect(page.sourceCheckedAt, page.dataId).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

/**
 * 項目の key・label は属性の原典台帳 (geo.ksj-attributes) から引く (GIS-ATTRIBUTE-LEDGER-01)。
 * pages.json に項目名を残してよいのは、台帳に属性が無い項目だけ。台帳に無い項目は縮小専用の一覧で固定する。
 */
type LedgerFile = {
  dataId: string;
  featureTypes: { attributes: { name: string; distributedName?: string; label: string; displayLabel?: string }[] }[];
};
const LEDGERS = new Map((KSJ_ATTRIBUTE_LEDGER_FILES as readonly LedgerFile[]).map((ledger) => [ledger.dataId, ledger]));
const ledgerKeys = (dataId: string) =>
  new Set(
    (LEDGERS.get(dataId)?.featureTypes ?? []).flatMap((featureType) =>
      featureType.attributes.map((attribute) => attribute.distributedName ?? attribute.name)
    )
  );

/** 台帳に属性が無い項目。A31b は配布ファイルが表示用の派生で属性を 1 つしか持たず観測できない。S10a の 6 件は配布ファイルに無い属性。減らす方向にだけ編集する */
const FIELDS_WITHOUT_LEDGER_ATTRIBUTE = [
  'A31b/A31b_201',
];

describe('項目の key・label は属性の台帳から引く', () => {
  const stored = pagesLedger.pages as { dataId: string; fields: { key: string; label?: string }[] }[];

  it('台帳に属性がある項目は pages.json に label を持たない (写しを作らない)', () => {
    for (const page of stored) {
      const keys = ledgerKeys(page.dataId);
      for (const field of page.fields) {
        if (keys.has(field.key)) expect(field.label, `${page.dataId}/${field.key}`).toBeUndefined();
      }
    }
  });

  it('台帳に属性が無い項目は縮小専用の一覧と一致し、pages.json に label を持つ', () => {
    const without = stored.flatMap((page) =>
      page.fields.filter((field) => !ledgerKeys(page.dataId).has(field.key)).map((field) => ({ id: `${page.dataId}/${field.key}`, label: field.label }))
    );
    expect(without.map((field) => field.id).sort()).toEqual([...FIELDS_WITHOUT_LEDGER_ATTRIBUTE].sort());
    for (const field of without) expect(field.label, field.id).toBeTruthy();
  });

  it('出力の項目はすべて項目名を持ち、台帳の displayLabel (無ければ label) と同じ', () => {
    for (const page of GEO_SOURCE_PAGES) {
      for (const field of page.fields) {
        expect(field.label, `${page.dataId}/${field.key}`).toBeTruthy();
        const attributes = (LEDGERS.get(page.dataId)?.featureTypes ?? [])
          .flatMap((featureType) => featureType.attributes)
          .filter((attribute) => (attribute.distributedName ?? attribute.name) === field.key);
        if (attributes.length === 0) continue;
        expect(field.label, `${page.dataId}/${field.key}`).toBe(attributes[0].displayLabel ?? attributes[0].label);
      }
    }
  });

  it('同じ属性名の項目名が地物の種類で食い違わない (どれを引いても同じ)', () => {
    for (const [dataId, ledger] of LEDGERS) {
      const labels = new Map<string, string>();
      for (const featureType of ledger.featureTypes) {
        for (const attribute of featureType.attributes) {
          const key = attribute.distributedName ?? attribute.name;
          const label = attribute.displayLabel ?? attribute.label;
          expect(labels.get(key) ?? label, `${dataId}/${key}`).toBe(label);
          labels.set(key, label);
        }
      }
    }
  });

  it('台帳から引いても、台帳へ移す前の項目名と同じ (一部を固定)', () => {
    const labelOf = (dataId: string, key: string) =>
      GEO_SOURCE_PAGES.find((page) => page.dataId === dataId)!.fields.find((field) => field.key === key)!.label;
    expect(labelOf('G04-a', 'G04a_001')).toBe('メッシュコード');
    expect(labelOf('L02', 'L02_005')).toBe('価格の年');
    expect(labelOf('A31a', 'A31a_102')).toBe('河川名（計画規模）');
    expect(labelOf('A31a', 'A31a_202')).toBe('河川名（想定最大規模）');
    expect(labelOf('A53', 'A53_003')).toBe('浸水深（3段階）');
    expect(labelOf('S12', 'stationName')).toBe('駅名');
    expect(labelOf('N02', 'serviceProviderType')).toBe('事業者種別コード');
    expect(labelOf('P04', 'facilityType')).toBe('医療機関の種類');
  });
});

