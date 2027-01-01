import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalCheckupVisitRate18months: MetricConfig = {
  "key": "dental-checkup-visit-rate-18months",
  "title": "1歳6か月児の歯科健診の受診率",
  "description": "市区町村が行う1歳6か月児の歯科健の対象人員のうち、実際に受けた人の割合。",
  "note": "市区町村が実施した健診の集計。ほかの年度の対象者が受けた分を含むため、100％を超えることがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065644",
    "cdTab": "120,130",
    "cdCat01": "120",
    "cdCat02": "100",
    "cdCat03": "240",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065644"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045013",
        "cdTab": "120,130",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdCat03": "240",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2021, 2022]},
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
