import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryExitRate: MetricConfig = {
  "key": "fishery-exit-rate",
  "title": "5年で漁業をやめた経営体の割合",
  "description": "5年前の漁業経営体のうち、今回の調査までに休業や廃業をした割合。",
  "note": "海に面した39都道府県が対象。青森・兵庫・和歌山・山口・徳島・愛媛・福岡・大分は県内が2つの海区に分かれ値が無いため含まない。2018年の経営体のうち2023年に休廃業していた割合（2018年は2013年との比較）。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002153181",
    "cdCat02": "1001",
    "axisRatio": {
      "axis": "cat01",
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
        "cdCat02": "001",
        "axisRatio": {
          "axis": "cat01",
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
