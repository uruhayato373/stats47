import data from '../../../../data/geo/source-pages/pages.json';
import { KSJ_ATTRIBUTE_LEDGER_FILES } from './ksj-attribute-ledger-files';

/**
 * Authored reading guides. Versions refer to the GIS registry, not the current year.
 * 記録の正本は台帳 `geo.source-pages` (data/geo/source-pages/pages.json + Schema)。ここは型を付けて export するだけ。
 * 配列の並びが公開と監査の順なので、台帳の並びのまま出す。
 * 項目の key・label は属性の原典台帳 (`geo.ksj-attributes`) から引く。ここ (pages.json) に残すのは読み物の文章
 * (description・単位・値の意味など) と、台帳に無い属性の label だけ。
 */
export type GeoSourceField = {
  key: string;
  label: string;
  description: string;
  unit?: string;
  alternateUnit?: { property: string; value: string; unit: string };
  values?: Record<string, string>;
  /** Some source files have distinct schemas (e.g. primary/secondary medical areas). */
  onlyWhenPresent?: true;
  /** A source may store zero for unpublished values or for a value recorded on another feature. */
  requiredCodes?: { key: string; values: string[]; fallback: string }[];
};
export type GeoSourceRollout = {
  wave: number;
  rights: 'source' | 'review' | 'conditions' | 'verified-cc' | 'verified-legacy';
  basis?: string;
  delivery?: 'hold' | 'web-only' | 'with-credit';
  repairVersion?: string;
  repairs?: {archive:string;sha256:string;files:{file:string;hash:string;bytes:number}[]}[];
  geometry: 'repair' | 'check' | 'point' | 'line' | 'area' | 'mixed';
  kml: 'web-only' | 'planned' | 'viewport';
  /** KML を配らない理由。web-only では必須 (スキーマが検査する) */
  kmlReason?: string;
  nameField?: string;
  cityField?: string;
  reviewedVersion?: string;
  reviewedAt?: string;
};
export type GeoSourcePageContent = {
  rollout: GeoSourceRollout;
  dataId: string;
  version: string;
  summary: string;
  period: string;
  coverage: string;
  reading: string;
  limitations: string;
  fields: GeoSourceField[];
  relatedIds: string[];
  sourceCheckedAt: string;
  additionalSources?: { label: string; url: string }[];
};

type LedgerAttribute = { name: string; distributedName?: string; label: string; displayLabel?: string };
type LedgerFile = { dataId: string; featureTypes: { attributes: LedgerAttribute[] }[] };

/** dataId → 配布ファイルでの属性名 (付け替えがあれば付け替え後) → 単体 GIS ページの項目名 (displayLabel、無ければ公式の label) */
const LEDGER_FIELD_LABELS: ReadonlyMap<string, ReadonlyMap<string, string>> = new Map(
  (KSJ_ATTRIBUTE_LEDGER_FILES as readonly LedgerFile[]).map((ledger) => {
    const labels = new Map<string, string>();
    for (const featureType of ledger.featureTypes) {
      for (const attribute of featureType.attributes) {
        const key = attribute.distributedName ?? attribute.name;
        if (!labels.has(key)) labels.set(key, attribute.displayLabel ?? attribute.label);
      }
    }
    return [ledger.dataId, labels] as const;
  })
);

type StoredField = Omit<GeoSourceField, 'label'> & { label?: string };

function resolveFields(dataId: string, fields: StoredField[]): GeoSourceField[] {
  const labels = LEDGER_FIELD_LABELS.get(dataId);
  return fields.map((field) => {
    const label = labels?.get(field.key) ?? field.label;
    if (!label) throw new Error(`${dataId} の項目 ${field.key} は属性の台帳にも pages.json にも項目名がありません`);
    return { ...field, label };
  });
}

export const GEO_SOURCE_PAGES: GeoSourcePageContent[] = (
  data.pages as (Omit<GeoSourcePageContent, 'fields'> & { fields: StoredField[] })[]
).map((page) => ({ ...page, fields: resolveFields(page.dataId, page.fields) }));

export function findGeoSourcePage(dataId: string, version?: string) {
  return GEO_SOURCE_PAGES.find(
    (page) => page.dataId === dataId && page.version === version
  );
}
