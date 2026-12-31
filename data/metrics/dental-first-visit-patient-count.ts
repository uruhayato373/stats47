import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalFirstVisitPatientCount: MetricConfig = {
  "key": "dental-first-visit-patient-count",
  "title": "歯科診療所の初診患者数",
  "description": "歯科診療所を初めて受診した患者の数。",
  "note": "歯科診療所の所在地で数える。3年に1度の詳しい調査（2020年）の値。9月の1か月間。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002132",
    "cdTab": "25",
    "cdCat01": "2",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002132"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295993",
        "cdTab": "25",
        "cdCat01": "2",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295993"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2020
    ]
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
