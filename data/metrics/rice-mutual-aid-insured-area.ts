import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceMutualAidInsuredArea: MetricConfig = {
  "key": "rice-mutual-aid-insured-area",
  "title": "水稲共済に加入する田の面積",
  "description": "水稲共済に加入した作付面積。",
  "note": "農作物共済（収穫量の減少などに共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。2019年産から加入が任意になり、収入保険へ移る農家もあるため、加入の量は作付面積全体を表さない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042250",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042250"
  },
  "denominator": "none",
  "surveyId": "crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002124432",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002124432"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421356",
        "cdCat01": "140",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421356"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794511",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "高知県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794511"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356373",
        "cdCat01": "140",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356373",
        "cdCat01": "140",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356373",
        "cdCat01": "140",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2020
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
