import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const driedUnsaltedProcessingPlantCount: MetricConfig = {
  "key": "dried-unsalted-processing-plant-count",
  "title": "するめなどの素干し品をつくる加工場の数",
  "description": "素干し品を製造した水産加工場の数。",
  "note": "水産物を加工する工場（水産加工場）を対象とする。複数の品目をつくる工場はそれぞれに数える。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001844607",
    "cdCat01": "015",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001844607"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119019",
        "cdTab": "320",
        "cdCat01": "25",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119019"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003260752",
        "cdCat01": "150",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003260752"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003123863",
        "cdCat01": "21",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003123863"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002146498",
        "cdCat02": "1015",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002146498"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2008,
      2013,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
