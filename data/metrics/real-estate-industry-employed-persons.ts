import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realEstateIndustryEmployedPersons: MetricConfig = {
  "key": "real-estate-industry-employed-persons",
  "title": "不動産業の就業者数",
  "description": "国勢調査の就業者のうち、不動産業で働く人の数（産業中分類）。",
  "note": "住んでいる県で数え、自営業主や家族従業者を含む。事業所のある場所で数える従業者数の統計とは一致しない。抽出調査票を抜き出して集計した推計値で、人数の少ない県は誤差が大きい。2005年は現在に近い産業分類に組み替えた集計。2000年以前は調査した当時の分類による。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003464346",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "0",
    "cdCat03": "68",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464346"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003464377",
    "cdCat01": "68",
    "cdCat02": "0",
    "cdTab": "2020_05",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464377"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209543",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "2330",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209543"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085792",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat04": "000",
        "cdCat05": "010",
        "cdCat03": "0063",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085792"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010967",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "232",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010967"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030898",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "000",
        "cdCat03": "048",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030898"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033588",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "060",
        "cdCat04": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033588"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031702",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "059",
        "cdCat04": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031702"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030144",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "009",
        "cdCat04": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030144"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209543",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "2330",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209543"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085811",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "0063",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085811"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032557",
        "cdCat01": "000",
        "cdCat02": "215",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032557"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
