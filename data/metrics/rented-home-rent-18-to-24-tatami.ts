import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rentedHomeRent18To24Tatami: MetricConfig = {
  "key": "rented-home-rent-18-to-24-tatami",
  "title": "居室の合計が18畳以上24畳未満の借家の家賃",
  "description": "居住室の畳数の合計が18畳以上24畳未満の借家の、1か月当たり家賃の平均。",
  "note": "家賃が0円の住宅を除いて平均した値。畳数は1部屋の広さではなく、住宅にある居住室の合計。",
  "unit": "円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021452",
    "cdCat01": "4",
    "cdCat02": "2",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021452"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356444",
        "cdCat01": "4",
        "cdCat02": "2",
        "cdTab": "40-2018",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356444"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083789",
        "cdCat01": "002",
        "cdCat02": "001",
        "cdCat03": "004",
        "cdCat04": "001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083789"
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
        "statsDataId": "0003104008",
        "cdTab": "70",
        "cdCat01": "00001",
        "cdCat02": "00009",
        "cdCat03": "00000",
        "cdCat04": "00000",
        "cdCat05": "00029",
        "cdCat07": "00001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104008"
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
        "statsDataId": "0003010771",
        "cdCat05": "30",
        "cdCat01": "01",
        "cdCat03": "10",
        "cdTab": "14",
        "cdCat02": "00",
        "cdCat04": "00",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010771"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2003,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
