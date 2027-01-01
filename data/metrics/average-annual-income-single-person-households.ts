import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageAnnualIncomeSinglePersonHouseholds: MetricConfig = {
  "key": "average-annual-income-single-person-households",
  "title": "一人暮らしの平均年収",
  "subtitle": "単身世帯",
  "description": "全国家計構造調査で、単身世帯の年間収入（1世帯当たりの平均）。",
  "note": "1世帯当たりの平均で、受け取りのない世帯も含めて割っている。世帯の人数や年齢の違いが額に表れる。標本調査。世帯の型ごとの世帯数は県によって少ない。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056011",
    "cdTab": "03-2024",
    "cdCat01": "0",
    "cdCat02": "2",
    "cdCat03": "2",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056011"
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
        "statsDataId": "0003426508",
        "cdTab": "03-2019",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "2",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003426508"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003463885",
        "cdTab": "03-2019",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "2",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003463885"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004001243",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "2",
        "cdTab": "03-2019",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004001243"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003426650",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "2",
        "cdTab": "03-2019",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003426650"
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
