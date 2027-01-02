import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingAllPersonnelCost: MetricConfig = {
  "key": "manufacturing-all-personnel-cost",
  "title": "製造業の人件費",
  "subtitle": "全事業所 (従業者3人以下を含む)",
  "description": "経済センサス‐活動調査による、製造業の事業所の、働く人の人件費と派遣の人に係る派遣会社への支払額の合計。",
  "note": "従業者3人以下の事業所も含む全事業所の集計で、従業者4人以上の事業所を対象にした指標とは値が違う。2011年の1年間の値。値が伏せられた都道府県は順位に含まれない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389796",
    "cdCat01": "190",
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
