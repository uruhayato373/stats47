import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilersPerFarm: MetricConfig = {
  "key": "broilers-per-farm",
  "title": "ブロイラー1戸当たりの飼養羽数",
  "description": "ブロイラーの飼養羽数を、飼養戸数で割った値。",
  "note": "飼養羽数が3,000羽未満でも年間の出荷が3,000羽以上の戸は調査の対象。毎年2月1日現在の値。農林業センサスを行う年は調査が無い年がある。",
  "unit": "千羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004041880",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004041880"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002115789",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002115789"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017758",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001923951",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001923951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871806",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871806"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003274475",
        "cdCat01": "003",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003274475"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218135",
        "cdCat01": "003",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218135"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177769",
        "cdCat01": "003",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177769"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238271",
        "cdCat01": "140",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238271",
        "cdCat01": "140",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238271"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2014,
      2016,
      2017,
      2018,
      2019,
      2021,
      2022,
      2023,
      2024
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
