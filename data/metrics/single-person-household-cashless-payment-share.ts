import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singlePersonHouseholdCashlessPaymentShare: MetricConfig = {
  "key": "single-person-household-cashless-payment-share",
  "title": "一人暮らしがキャッシュレスで支払う割合",
  "subtitle": "単身世帯",
  "description": "全国家計構造調査で、単身世帯の消費支出のうち、クレジットカード・掛け払い・月賦・電子マネーで支払った金額の割合。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。口座振替など、購入形態を調べない支払いは分母にだけ入る場合がある。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040023",
    "cdTab": "02-2024",
    "cdCat01": "2",
    "cdCat02": "000",
    "cdCat03": "2",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "02",
        "03"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040023"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424735",
        "cdTab": "02-2019",
        "cdCat01": "2",
        "cdCat02": "000",
        "cdCat03": "2",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "02",
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424735"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459750",
        "cdTab": "02-2019",
        "cdCat01": "2",
        "cdCat02": "000",
        "cdCat03": "2",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "02",
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459750"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424496",
        "cdTab": "02-2019",
        "cdCat01": "2",
        "cdCat02": "000",
        "cdCat03": "2",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "02",
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424496"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2014,
      2019,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
