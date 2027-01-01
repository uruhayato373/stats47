import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singlePersonHouseholdMonthlyEatingOutNsfie: MetricConfig = {
  "key": "single-person-household-monthly-eating-out-nsfie",
  "title": "一人暮らしの外食費",
  "subtitle": "単身世帯・1か月の平均",
  "description": "全国家計構造調査で、単身世帯の1か月の外食への支出（1世帯当たりの平均）。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。学生の単身世帯などは調査の対象外があり、県ごとの世帯数が少ないため誤差が大きい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "2",
    "cdCat02": "0",
    "cdCat03": "21010112",
    "cdCat04": "000",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040005"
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
        "statsDataId": "0003424741",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "0",
        "cdCat03": "21010112",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424741"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004000613",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "0",
        "cdCat03": "21010112",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004000613"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459753",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "0",
        "cdCat03": "21010112",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459753"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424502",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "0",
        "cdCat03": "21010112",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424502"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
