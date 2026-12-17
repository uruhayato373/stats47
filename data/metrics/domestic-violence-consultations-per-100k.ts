import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticViolenceConsultationsPer100k: MetricConfig = {
  "key": "domestic-violence-consultations-per-100k",
  "title": "配偶者暴力相談支援センターの相談件数",
  "subtitle": "人口10万人当たり",
  "denominator": { "kind": "population", "per": 100000 },
  "description": "配偶者暴力相談支援センターの年度間の相談件数 (domestic-violence-consultations) を、同じ年の総人口 (total-population) で割り、人口10万人当たりに換算した値。",
  "note": "相談件数は窓口の数と周知に左右され、被害の多さを示さない。人口の多い県ほど件数が大きくなる見え方を補正した値で、センターの所在地による集計のため、相談した人の住所地ではない。年度の値を同じ西暦年の総人口で割っている。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {},
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "scaleFactor": 100000,
    "numeratorKey": "domestic-violence-consultations",
    "denominatorKey": "total-population",
    "description": "相談件数 ÷ 総人口 × 100,000。同じ年 (年度の開始年と西暦年) のデータ同士を割る。",
  },
  "isActive": true,
};
