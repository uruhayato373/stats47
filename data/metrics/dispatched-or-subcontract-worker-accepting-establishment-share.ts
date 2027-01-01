import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dispatchedOrSubcontractWorkerAcceptingEstablishmentShare: MetricConfig = {
  "key": "dispatched-or-subcontract-worker-accepting-establishment-share",
  "title": "派遣や下請けの人を受け入れている事業所の割合",
  "description": "民営事業所のうち、別の会社から来た派遣や下請けの人が働いている事業所の割合。",
  "note": "派遣と下請けを分けていないため、2009年からの派遣社員だけの割合とは比べられない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003000426",
    "cdCat01": "002",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "018"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003000426"
  },
  "denominator": "none",
  "surveyId": "establishment-enterprise-census-survey",
  "supplementalSources": [
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041677",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041464",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041464"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "2009年からは下請けを含まない派遣だけの調べ方に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2001,
      2004,
      2006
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
