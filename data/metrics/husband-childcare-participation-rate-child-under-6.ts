import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const husbandChildcareParticipationRateChildUnder6: MetricConfig = {
  "key": "husband-childcare-participation-rate-child-under-6",
  "title": "6歳未満の子がいる夫が育児をする割合",
  "description": "6歳未満の子供がいる世帯の夫のうち、ある1日に育児をした人の割合（週全体の平均）。",
  "note": "夫婦と子供の世帯（親などと同居する世帯を除く）で、6歳未満の子供がいる世帯の夫・妻が対象。週全体の1日平均。県ごとの標本は小さく誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457581",
    "cdTab": "202110A09B08",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "1",
    "cdCat04": "0",
    "cdCat05": "2",
    "cdCat06": "09",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457581"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066936",
        "cdCat01": "001",
        "cdCat02": "013",
        "cdCat03": "003",
        "cdCat04": "061",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066936"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198879",
        "cdTab": "2016A9",
        "cdCat01": "1",
        "cdCat03": "1",
        "cdCat04": "1",
        "cdCat05": "0",
        "cdCat06": "2",
        "cdCat07": "H0909",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198879"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2016,
      2021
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
