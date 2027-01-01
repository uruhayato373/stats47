import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const saunaBathFacilityCount: MetricConfig = {
  "key": "sauna-bath-facility-count",
  "title": "サウナ風呂の施設数",
  "description": "公衆浴場の営業許可を受けた施設のうち、サウナ風呂として許可を受けた施設の数。",
  "note": "年度末の数。都道府県や市が分けた区分による。",
  "unit": "施設",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066838",
    "cdTab": "1070",
    "cdCat02": "140",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "120"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066838"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048184",
        "cdTab": "1070",
        "cdCat02": "140",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "120"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048184"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027009",
        "cdTab": "1070",
        "cdCat02": "140",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "120"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027009"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
