import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const extensionReconstructionFloorAreaShare: MetricConfig = {
  "key": "extension-reconstruction-floor-area-share",
  "title": "着工床面積に占める増築・改築の割合",
  "description": "着工した建物の床面積のうち、増築と改築の工事が占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117503",
    "cdTab": "13",
    "cdCat02": "11",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "13",
        "14"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117503"
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114493",
        "cdCat02": "11",
        "cdTab": "13",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "11"
          ],
          "numeratorCodes": [
            "13",
            "14"
          ]
        },
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114493"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
