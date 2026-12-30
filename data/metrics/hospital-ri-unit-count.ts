import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalRiUnitCount: MetricConfig = {
  "key": "hospital-ri-unit-count",
  "title": "病院のシンチグラム装置の台数",
  "description": "病院がRI検査（シンチグラム。放射性の薬を使う画像検査）に使う装置の台数。",
  "note": "2023年10月1日現在の台数。病院の所在地で数える。一般診療所にある機器は含まない。",
  "unit": "台",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024873",
    "cdTab": "53",
    "cdCat03": "1",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "cdCat01": "21",
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024873"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
        "unit": "台/10万人",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
