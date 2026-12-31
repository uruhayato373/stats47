import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soybeanMutualAidCoverageRate: MetricConfig = {
  "key": "soybean-mutual-aid-coverage-rate",
  "title": "大豆共済の加入率(面積)",
  "description": "大豆の作付面積のうち、畑作物共済に加入している面積の割合。",
  "note": "畑作物共済（大豆などの畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値で、大豆の共済を扱う県だけを含む。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042290",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042290"
  },
  "denominator": "none",
  "surveyId": "field-crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002121955",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002121955"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001918680",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001918680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001793451",
        "cdCat01": "013",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001793451"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366407",
        "cdCat01": "160",
        "cdCat02": "130",
        "cdCat03": "100",
        "cdCat04": "100",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366407"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
