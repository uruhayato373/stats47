import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherEducationLearningSupportEmployedPersons: MetricConfig = {
  "key": "other-education-learning-support-employed-persons",
  "title": "塾や習い事など学校以外の教育で働く人の数",
  "description": "国勢調査の就業者のうち、その他の教育、学習支援業（学習塾、教養・技能教授業、社会教育など）で働く人の数（産業中分類）。",
  "note": "住んでいる県で数え、自営業主や家族従業者を含む。事業所のある場所で数える従業者数の統計とは一致しない。抽出調査票を抜き出して集計した推計値で、人数の少ない県は誤差が大きい。2005年は現在に近い産業分類に組み替えた集計。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003464346",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "0",
    "cdCat03": "82",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464346"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003464377",
    "cdCat01": "82",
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
        "cdCat05": "2960",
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
        "cdCat03": "0080",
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
        "cdCat02": "295",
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
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033626",
        "cdCat01": "000",
        "cdCat02": "252",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033626"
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
        "cdCat05": "2960",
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
        "cdCat03": "0080",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085811"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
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
    "colorScheme": "interpolatePurples",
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
