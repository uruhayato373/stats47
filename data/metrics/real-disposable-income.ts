import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const realDisposableIncome: MetricConfig = {
  key: 'real-disposable-income',
  title: '実質可処分所得（物価補正後）',
  description:
    '県庁所在市等の勤労者世帯の月間可処分所得を消費者物価地域差指数で除し100を乗じた参考値です。所得と物価指数の地理範囲は同一ではなく、個々の世帯の購買力や時系列の実質成長率を直接示すものではありません。',
  unit: '円',
  category: 'economy',
  source: {
    kind: 'external',
    fetcherKey: 'calculated',
    config: {},
  },
  entities: ['prefecture'],
  // 分子 disposable-income-worker-households を 1975-2024 へ広げたのに合わせる。
  // 起点 2013 は分母 consumer-price-difference-index-overall の下限 (R2 実測 2013-2025) で、
  // 比が成立するのは両者が重なる年だけ。上限は分子・分母の最新年 2025 (2026-12-17 に R2 で 2025 年 47 県を確認。計算型なので calculated-stats の後に値が付く)。
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    from: 2013,
    to: 2025,
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  calculation: {
    isCalculated: true,
    type: 'ratio',
    numeratorKey: 'disposable-income-worker-households',
    denominatorKey: 'consumer-price-difference-index-overall',
    // 分母は「全国=100」の指数 (無次元) なので期間は混ざらない。×100 で円に戻す。
    scaleFactor: 100,
  },
  isActive: true,
};
