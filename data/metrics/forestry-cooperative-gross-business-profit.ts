import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeGrossBusinessProfit: MetricConfig = {
  "key": "forestry-cooperative-gross-business-profit",
  "title": "森林組合の事業総利益",
  "description": "森林組合の事業収益から事業の費用を引いた利益。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043664",
    "valueScale": 0.00001,
    "cdCat02": "1037",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043664"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001873149",
        "cdCat02": "037",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001873149"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111283",
        "cdCat02": "1037",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.00001
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006691",
        "cdCat02": "1037",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006691"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.00001
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065864",
        "cdCat02": "1037",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065864"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.00001
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001924418",
        "cdCat02": "037",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001924418"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2023
  },
  "yearFormat": "fiscal",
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
