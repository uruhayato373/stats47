import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeWorkerRetirementMutualAidCoverage: MetricConfig = {
  "key": "forestry-cooperative-worker-retirement-mutual-aid-coverage",
  "title": "森林組合の作業員の林業の退職金共済加入割合",
  "description": "森林組合が雇う作業員（事務員を除く）のうち、林業退職金共済に加入している人の割合。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043680",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1300"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043680"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111299",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1300"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111299"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065878",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1300"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006705",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1300"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006705"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2023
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
