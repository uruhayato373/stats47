import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialCropCooperativeCorporationCount: MetricConfig = {
  "key": "industrial-crop-cooperative-corporation-count",
  "title": "茶やこんにゃくなどの工芸作物の農事組合法人の数",
  "description": "茶やこんにゃくなどの工芸作物を主な作目にする農事組合法人の数。",
  "note": "農事組合法人は、農業者が共同で農業などを行うための法人。各年3月31日現在の数。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002067014",
    "cdCat02": "1014",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合等現在数統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002067014"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-count-statistics",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001887907",
        "cdCat02": "014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001887907"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002122479",
        "cdCat02": "1014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002122479"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004041495",
        "cdCat02": "1014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004041495"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003350697",
        "cdCat01": "230",
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003350697"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003350642",
        "cdCat01": "230",
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003350642"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003283586",
        "cdCat01": "014",
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003283586"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003417801",
        "cdCat01": "140",
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003417801"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002003146",
        "cdCat02": "1014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002003146"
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
