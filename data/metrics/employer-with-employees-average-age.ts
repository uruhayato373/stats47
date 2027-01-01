import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employerWithEmployeesAverageAge: MetricConfig = {
  "key": "employer-with-employees-average-age",
  "title": "人を雇う自営業主の平均年齢",
  "description": "従業上の地位が「雇人のある業主」の就業者の平均年齢。",
  "note": "住んでいる県で数える。年齢が不詳の人は除いて計算している。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450617",
    "cdTab": "2020_38",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "3",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450617"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052126",
        "cdTab": "340",
        "cdCat01": "00710",
        "cdCat02": "800",
        "cdCat03": "008",
        "cdCat04": "000",
        "cdCat05": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052126"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175081",
        "cdTab": "340",
        "cdCat01": "00710",
        "cdCat02": "0080",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "1500",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175081"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033137",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "005",
        "cdCat05": "001",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2000,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
