import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uplandFieldUtilizationRate: MetricConfig = {
  "key": "upland-field-utilization-rate",
  "title": "畑の耕地利用率",
  "description": "畑の面積に対する、1年間に作物を作付け（栽培）した延べ面積の割合。同じ土地で2回作ると2回分を数える。",
  "note": "作付けのない畑が多いほど低く、年に2回以上使う畑が多いほど高くなる。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046171",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046171"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008234",
        "cdCat02": "1022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008234"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114639",
        "cdCat02": "1022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114639"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2023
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
  "isActive": true,
};
