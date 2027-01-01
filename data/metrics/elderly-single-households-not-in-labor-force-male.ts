import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlySingleHouseholdsNotInLaborForceMale: MetricConfig = {
  "isActive": true,
  "key": "elderly-single-households-not-in-labor-force-male",
  "title": "65歳以上の単身者世帯（非労働力人口）",
  "subtitle": "男性",
  "unit": "世帯",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F140121",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450549",
    "cdCat01": "1",
    "cdCat02": "00",
    "cdCat03": "2",
    "cdCat04": "R3",
    "cdTab": "2020_23",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450549"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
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
        "unit": "世帯/10万人",
        "decimalPlaces": 1
      },
      {
        "type": "series",
        "metric": "elderly-single-households-not-in-labor-force-female",
        "label": "女性",
      },
    ]
  }
};
