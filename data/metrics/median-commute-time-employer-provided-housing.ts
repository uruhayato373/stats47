import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medianCommuteTimeEmployerProvidedHousing: MetricConfig = {
  "key": "median-commute-time-employer-provided-housing",
  "title": "社宅・官舎に住む世帯の通勤時間の中央値",
  "description": "住宅・土地統計調査の給与住宅に住む雇用者の主世帯で、家計を主に支える人の通勤時間の中位数。",
  "note": "標本調査の推計値。家計を主に支える人が雇用者 (会社員など) の主世帯が対象。通勤時間は片道。中位数は、短い順に並べたとき真ん中に来る値。1988・2018年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
  "unit": "分",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021694",
    "cdCat01": "0",
    "cdCat02": "23",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021694"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355544",
        "cdCat02": "2130",
        "cdTab": "37-2018",
        "cdCat01": "0",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355544"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105137",
        "cdTab": "75",
        "cdCat01": "00026",
        "cdCat02": "00011",
        "cdCat03": "00004",
        "cdCat04": "00000",
        "cdCat07": "00001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081808",
        "cdCat01": "006",
        "cdCat02": "000",
        "cdCat03": "011",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081808"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080775",
        "cdCat02": "006",
        "cdCat03": "000",
        "cdCat04": "012",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080775"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003016412",
        "cdCat01": "12",
        "cdCat02": "00",
        "cdCat03": "11",
        "cdTab": "36",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003016412"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080336",
        "cdCat01": "006",
        "cdCat02": "011",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080336"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355544",
        "cdCat01": "0",
        "cdCat02": "2130",
        "cdTab": "37-2018",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355544"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1988,
      1993,
      1998,
      2008,
      2013,
      2018,
      2023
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
