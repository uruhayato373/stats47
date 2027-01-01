import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wildBoarThighUnitPrice: MetricConfig = {
  "key": "wild-boar-thigh-unit-price",
  "title": "イノシシのモモ肉の販売単価",
  "description": "食肉処理施設が卸売・小売向けに販売したイノシシのモモ肉の1kg当たりの価格。",
  "note": "野生鳥獣の食肉処理施設の実績。施設の無い県や公表されない県は値を載せていない。",
  "unit": "円/kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324412",
    "cdCat01": "004",
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324412"
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004046292",
        "cdCat02": "1026",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004046292"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119991",
        "cdCat02": "1026",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119991"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119710",
        "cdCat02": "1026",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119710"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017371",
        "cdCat02": "1026",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017371"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001919677",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001919677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879297",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879297"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876671",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "野生鳥獣資源利用実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876671"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "wildlife-resource-use-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
