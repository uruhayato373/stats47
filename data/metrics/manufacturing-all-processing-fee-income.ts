import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingAllProcessingFeeIncome: MetricConfig = {
  "key": "manufacturing-all-processing-fee-income",
  "title": "製造業の加工賃収入額",
  "subtitle": "全事業所 (従業者3人以下を含む)",
  "description": "経済センサス‐活動調査による、他の企業の原材料や製品を加工して受け取った加工賃の収入額。",
  "note": "従業者3人以下の事業所も含む全事業所の集計で、従業者4人以上の事業所を対象にした指標とは値が違う。2011年の1年間の値。値が伏せられた都道府県は順位に含まれない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389796",
    "cdCat01": "160",
    "cdCat02": "000",
    "cdCat03": "1750",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389796"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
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
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
