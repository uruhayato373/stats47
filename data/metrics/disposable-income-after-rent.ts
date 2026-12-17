import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const disposableIncomeAfterRent: MetricConfig = {
  key: 'disposable-income-after-rent',
  title: '家賃差引の参考額（月額）',
  description:
    '県庁所在市等の勤労者世帯の月間可処分所得から、二人以上の世帯の年間民営家賃消費支出額を12で除した額を差し引いた参考計算です。両系列の世帯範囲が異なるため、同一世帯の実際の手残りや都道府県全体の生活余力を示すものではありません。',
  unit: '円',
  category: 'economy',
  source: {
    kind: 'external',
    fetcherKey: 'calculated',
    config: {},
  },
  entities: ['prefecture'],
  // 分子 disposable-income-worker-households を 1975-2024 へ広げたのに合わせる。
  // 起点 2007 は分母 private-rent-consumption-expenditure の下限 (R2 実測 2007-2025) で、
  // 差が成立するのは両者が重なる年だけ。上限は分子・分母の最新年 2025 (2026-12-17 に R2 で 2025 年 47 県を確認。計算型なので calculated-stats の後に値が付く)。
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    from: 2007,
    to: 2025,
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  calculation: {
    isCalculated: true,
    type: 'subtraction',
    numeratorKey: 'disposable-income-worker-households',
    denominatorKey: 'private-rent-consumption-expenditure',
    // ★分子は月額 (SSDS L3130・2024 全国 522,569 円)、分母は年額
    // (家計調査 年次表。同一表の消費支出 2024 全国が 3,602,915 円で年額と確定)。
    // 宣言前は月額から年額をそのまま引いており控除額が 12 倍過大だった
    // (2026-08-05 発見。1 位が山形→東京に入れ替わり 46/47 県の順位が動く規模)。
    periodAlign: {
      numerator: 'monthly',
      denominator: 'annual',
      result: 'monthly',
    },
  },
  // 期間是正 (2026-08-05) 後の実データから機械算出した値。旧文言は控除額が 12 倍過大
  // だった時代のもので「1位山形県 545,206円・最下位沖縄県 167,326円・3.3倍」と書いていた。
  isActive: true,
};
