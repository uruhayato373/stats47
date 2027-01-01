import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gibierFacilityWithMetalDetectorCount: MetricConfig = {
  "key": "gibier-facility-with-metal-detector-count",
  "title": "金属探知機のあるジビエ処理施設の数",
  "description": "肉に残った弾などを見つける金属探知機を置く施設の数。",
  "note": "ジビエ(野生の鳥や獣の肉)を処理する施設を調べた値。値が無い県は、該当が無いか公表されていない。",
  "unit": "施設",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046299",
    "cdCat02": "1014",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046299"
  },
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002120000",
        "cdCat02": "1014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002120000"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119716",
        "cdCat02": "1036",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119716"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017380",
        "cdCat02": "1036",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017380"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001919700",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001919700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879320",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879320"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876694",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876694"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003324435",
        "cdCat01": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003324435"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2019,
      2020,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
