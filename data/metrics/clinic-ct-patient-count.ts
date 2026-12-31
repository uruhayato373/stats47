import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicCtPatientCount: MetricConfig = {
  "key": "clinic-ct-patient-count",
  "title": "診療所でCT検査を受けた患者数",
  "description": "一般診療所でCTの検査を受けた患者の数。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査（2020年）の値。9月の1か月間の実績。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002125",
    "cdTab": "9",
    "cdCat03": "1",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "51",
        "54",
        "57",
        "60",
        "35"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002125"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
