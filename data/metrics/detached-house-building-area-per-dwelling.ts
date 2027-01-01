import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const detachedHouseBuildingAreaPerDwelling: MetricConfig = {
  "key": "detached-house-building-area-per-dwelling",
  "title": "一戸建て住宅の建築面積",
  "description": "一戸建て住宅1戸あたりの建築面積(建物を真上から見た面積)の平均。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025539",
    "cdCat01": "1",
    "cdCat02": "0",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025539"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407786",
        "cdCat01": "1",
        "cdCat02": "0",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407786"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102419",
        "cdCat02": "00001",
        "cdCat03": "00000",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102419"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083480",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "000",
        "cdCat04": "001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083480"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081670",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "001",
        "cdCat04": "000",
        "cdCat05": "012",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081670"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009931",
        "cdTab": "01",
        "cdCat01": "02",
        "cdCat02": "00",
        "cdCat03": "10",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009931"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
