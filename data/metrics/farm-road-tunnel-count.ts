import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmRoadTunnelCount: MetricConfig = {
  "key": "farm-road-tunnel-count",
  "title": "農道トンネルの数",
  "description": "農道にあるトンネルの数。",
  "note": "毎回8月1日現在。幅1.8m以上の農道が対象。",
  "unit": "個",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047521",
    "cdCat02": "1005",
    "cdCat03": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農道整備状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047521"
  },
  "denominator": "none",
  "surveyId": "farm-road-survey",
  "supplementalSources": [
    {
      "years": [2007, 2008, 2009],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農業資源調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002062623",
        "cdCat02": "1005",
        "cdCat03": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002062623"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002110995",
        "cdCat02": "1005",
        "cdCat03": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110995"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334481",
        "cdCat01": "005",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334481"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874085",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874085"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334480",
        "cdCat01": "005",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334480"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003205900",
        "cdCat01": "005",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003205900"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874154",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874154"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2008, 2009, 2016, 2017, 2018, 2019, 2020, 2022, 2023, 2024]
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
