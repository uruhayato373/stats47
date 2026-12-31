import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const moverIntoOwnedHomeRatio: MetricConfig = {
  "key": "mover-into-owned-home-ratio",
  "title": "引っ越し世帯のうち持ち家に入った割合",
  "description": "住宅・土地統計調査の2019年1月以降に今の住宅へ入居した主世帯のうち、今の住まいが持ち家の世帯の割合。",
  "note": "標本調査の推計値。2023年は2019年以降、2018年は2014年以降に入居した世帯が対象。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021740",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021740"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355579",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355579"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
      2023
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
