import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorEstablishmentShare: MetricConfig = {
  "key": "sole-proprietor-establishment-share",
  "title": "個人経営の事業所の割合",
  "description": "民営事業所のうち、経営組織が個人経営の事業所の割合。",
  "note": "公務を除く全産業が対象。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111057",
    "cdTab": "003",
    "cdCat02": "010",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "008"
      ],
      "denominatorCodes": [
        "007"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111057"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032533",
        "cdTab": "003",
        "cdCat01": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032533"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2014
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
