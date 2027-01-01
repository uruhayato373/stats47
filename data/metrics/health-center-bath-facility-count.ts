import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthCenterBathFacilityCount: MetricConfig = {
  "key": "health-center-bath-facility-count",
  "title": "ヘルスセンターなどの入浴施設の数",
  "description": "公衆浴場の営業許可を受けた施設のうち、休憩や食事もできるヘルスセンターなど、銭湯以外の入浴施設の数。",
  "note": "年度末の数。都道府県や市が分けた区分による。",
  "unit": "施設",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066838",
    "cdTab": "1070",
    "cdCat02": "130",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "110",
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
        "cdCat02": "130",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "110",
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
        "cdCat02": "130",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "110",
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
