import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const edgedToolHandToolManufacturingIndustryValueAdded: MetricConfig = {
  "key": "edged-tool-hand-tool-manufacturing-industry-value-added",
  "title": "利器工匠具・手道具製造業（やすり、のこぎり、食卓用刃物を除く）の付加価値額",
  "subtitle": "従業者4人以上の事業所",
  "description": "経済センサス‐活動調査の製造業の産業分類「利器工匠具・手道具製造業（やすり、のこぎり、食卓用刃物を除く）」の事業所の1年間の付加価値額 (従業者29人以下の事業所は粗付加価値額)。",
  "note": "従業者4人以上の事業所の値。2011年の1年間の値。従業者29人以下の事業所は粗付加価値額で数える。事業所は主に作っている品で1つの業種に分けている。値が伏せられた都道府県と、該当する事業所の無い都道府県は順位に含まれない。",
  "unit": "万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389798",
    "cdTab": "9760",
    "cdCat01": "7720",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389798"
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
        "unit": "万円/10万人",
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
