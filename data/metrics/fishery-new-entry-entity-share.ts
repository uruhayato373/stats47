import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryNewEntryEntityShare: MetricConfig = {
  "key": "fishery-new-entry-entity-share",
  "title": "新しく漁業を始めた経営体の割合",
  "description": "個人の漁業経営体のうち、前回調査のあとに新しく漁業を始めた経営体が占める割合。",
  "note": "海に面した39都道府県が対象。青森・兵庫・和歌山・山口・徳島・愛媛・福岡・大分は県内が2つの海区に分かれ値が無いため含まない。個人経営体が対象。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002153181",
    "cdCat01": "1001",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005"
      ],
      "denominatorCodes": [
        "1006"
      ]
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002153181"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001852357",
        "cdCat01": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "006"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001852357"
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
