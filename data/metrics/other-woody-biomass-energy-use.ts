import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherWoodyBiomassEnergyUse: MetricConfig = {
  "key": "other-woody-biomass-energy-use",
  "title": "チップ・ペレット・薪・おが粉以外の木質燃料の利用量",
  "description": "事業所が使った、木材チップ・ペレット・薪・おが粉以外の木質バイオマスの量。",
  "note": "木質バイオマスを発電機やボイラーで使う事業所が対象。家庭の薪ストーブなどは含まない。",
  "unit": "t",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045594",
    "cdCat02": "1005",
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
        "cdCat02": "1005",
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
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874378",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874378"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003223348",
        "cdTab": "02",
        "cdCat01": "140",
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223348"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003296648",
        "cdCat01": "005",
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003296648"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2018,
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
