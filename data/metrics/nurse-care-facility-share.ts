import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurseCareFacilityShare: MetricConfig = {
  "key": "nurse-care-facility-share",
  "title": "介護施設などで働く看護師の割合",
  "description": "働いている看護師のうち、介護老人保健施設や特別養護老人ホーム、介護サービスの事業所などで働く人の割合。",
  "note": "2年ごとの12月末の届出による。働いている看護師だけを数え、准看護師は含まない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068819",
    "cdTab": "0270",
    "cdCat01": "000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "300",
        "310",
        "320",
        "330",
        "340",
        "350"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068819"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026944",
        "cdTab": "0270",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "300",
            "310",
            "320",
            "330",
            "340",
            "350"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026944"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2022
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
