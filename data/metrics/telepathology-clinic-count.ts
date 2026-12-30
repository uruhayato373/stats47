import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const telepathologyClinicCount: MetricConfig = {
  "key": "telepathology-clinic-count",
  "title": "遠隔病理診断をする診療所数",
  "description": "遠隔病理診断の仕組みを使っている一般診療所の数。診断を依頼する側と依頼を受ける側の両方を含む。",
  "note": "2023年10月1日現在。診療所の所在地で数え、歯科診療所は含まない。数か所しかない県が多い。該当する診療所が無い県は値が無い。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024904",
    "cdTab": "8",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024904",
    "cdCat01": "7"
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
        "unit": "施設/10万人",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
