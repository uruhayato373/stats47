import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticWoodPelletEnergyUse: MetricConfig = {
  "key": "domestic-wood-pellet-energy-use",
  "title": "燃料に使う国産の木質ペレットの量",
  "description": "事業所がエネルギー利用した木質ペレットのうち、国内で製造されたもの。",
  "note": "木質バイオマスを発電機やボイラーで使う事業所が対象。家庭の薪ストーブなどは含まない。",
  "unit": "t",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045594",
    "cdCat02": "1024",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木質バイオマスエネルギー利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045594"
  },
  "denominator": "none",
  "surveyId": "woody-biomass-energy-survey",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045564",
        "cdCat02": "1024",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045564"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001919750",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001919750"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874380",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874380"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003296650",
        "cdCat01": "002",
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003296650"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2020,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
