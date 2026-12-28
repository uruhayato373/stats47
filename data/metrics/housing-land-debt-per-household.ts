import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const housingLandDebtPerHousehold: MetricConfig = {
  key: 'housing-land-debt-per-household',
  title: '住宅・土地のための負債残高',
  subtitle: '総世帯・1世帯当たり',
  denominator: { kind: 'household', per: 1 },
  description:
    '住宅・土地の購入や建築等に関する負債残高を、負債のない世帯も含む総世帯の平均で比較します。',
  note: '2004〜2024年に5年ごとに行われた調査（2014年までは全国消費実態調査）の家計資産・負債に関する結果、表4-1。総世帯・全世帯・世帯主男女平均。住宅ローンを持つ世帯だけの平均ではなく、負債のない世帯も含みます。住宅・土地以外の負債や月賦・年賦を加えた金融負債総額と区別し、年間の返済額・返済負担率とはみなしません。千円単位の推計値のため内訳と総額には丸め差があり、都道府県の平均値を単純平均して全国値は作りません。',
  unit: '千円',
  category: 'economy',
  source: {
    kind: 'estat',
    statsDataId: '0004062105',
    cdTab: '04-2024',
    cdCat01: '0',
    cdCat02: '0',
    cdCat03: '0',
    cdCat04: '221',
    displayName: '全国家計構造調査',
    url: 'https://www.e-stat.go.jp/dbview?sid=0004062105',
  },
  entities: ['prefecture'],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: { from: 2004, to: 2024 },
  yearFormat: 'calendar',
  display: { conversionFactor: 1, decimalPlaces: 0 },
  isActive: true,
};
