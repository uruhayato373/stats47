import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beveragesExcludingMilkRetailItemSales: MetricConfig = {
  "key": "beverages-excluding-milk-retail-item-sales",
  "title": "飲料（牛乳を除く）の小売販売額",
  "description": "経済センサス‐活動調査で、県内の小売事業所が販売した品目「飲料(牛乳を除く・茶類飲料を含む)」の年間販売額の合計。",
  "note": "その品目を扱うすべての業種の小売事業所の販売額を合計する。事業所のある県で数え、買った人の住む県とは一致しない。販売額は調査の前の年の1年間の額。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003266",
    "cdTab": "703-2021",
    "cdCat01": "58931",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003266"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
