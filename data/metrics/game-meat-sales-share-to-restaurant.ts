import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameMeatSalesShareToRestaurant: MetricConfig = {
  "key": "game-meat-sales-share-to-restaurant",
  "title": "ジビエの食肉販売に占める外食や宿泊施設向けの割合",
  "description": "食肉処理施設が販売したジビエの食肉の量のうち、外食産業・宿泊施設向けの割合。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324420",
    "cdCat01": "005",
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324420"
  },
  "supplementalSources": [
    {
      "years": [2018],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876679",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876679"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879305",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879305"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2020],
      "source": {
        "kind": "estat",
        "statsDataId": "0001919685",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "005",
            "006"
          ]
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001919685"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2021],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017376",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1015",
            "1016"
          ]
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017376"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2022],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119715",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1015",
            "1016"
          ]
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119715"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2023],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119996",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1015",
            "1016"
          ]
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119996"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0004046295",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1015",
            "1016"
          ]
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004046295"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]},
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
