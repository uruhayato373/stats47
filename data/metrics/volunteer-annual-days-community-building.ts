import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const volunteerAnnualDaysCommunityBuilding: MetricConfig = {
  "key": "volunteer-annual-days-community-building",
  "title": "まちづくりのボランティアをする人の年間活動日数",
  "description": "まちづくりのためのボランティア活動をした人が、1年間に活動した平均の日数。",
  "note": "過去1年間にその活動をした人だけの平均。活動した人の割合（行動者率）とは別の値。行動した人が少ない活動は県ごとの誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間を含む。",
  "unit": "日",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003455939",
    "cdCat01": "0",
    "cdCat02": "99000",
    "cdCat03": "0",
    "cdCat04": "06",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003455939"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188617",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "H1306",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188617"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
