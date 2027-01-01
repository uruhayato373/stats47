import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sportsAnnualDaysHiking: MetricConfig = {
  "key": "sports-annual-days-hiking",
  "title": "登山・ハイキングをする人の山歩きの年間日数",
  "description": "登山やハイキングをした人が、1年間にその活動をした平均の日数。",
  "note": "過去1年間にその活動をした人だけの平均。活動した人の割合（行動者率）とは別の値。行動した人が少ない活動は県ごとの誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間を含む。",
  "unit": "日",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456411",
    "cdCat01": "0",
    "cdCat02": "99000",
    "cdCat03": "17",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003456411"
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
        "statsDataId": "0003065326",
        "cdCat01": "065",
        "cdCat02": "001",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065326"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188461",
        "cdCat01": "0",
        "cdCat04": "H1317",
        "cdCat03": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188461"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000091283",
        "cdCat01": "000",
        "cdCat02": "036",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000093555",
        "cdCat01": "001",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000093555"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      2006,
      2011,
      2016,
      2021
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
