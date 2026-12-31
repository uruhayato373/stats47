import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleWorkerShareProfessionalTechnicalEstablishments: MetricConfig = {
  "key": "female-worker-share-professional-technical-establishments",
  "title": "学術研究・専門・技術サービス業で働く人に占める女性の割合",
  "description": "経済センサス‐活動調査で、学術研究・専門・技術サービス業の民営事業所の従業者のうち女性の割合。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005659",
    "cdCat01": "L",
    "cdCat02": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "115-2021"
      ],
      "denominatorCodes": [
        "113-2021"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005659"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218720",
        "cdCat01": "000",
        "cdCat02": "14330",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "4070"
          ],
          "denominatorCodes": [
            "4050"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218720"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094569",
        "cdCat01": "000",
        "cdCat02": "16640",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "995"
          ],
          "denominatorCodes": [
            "993"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094569"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2016,
      2021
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
