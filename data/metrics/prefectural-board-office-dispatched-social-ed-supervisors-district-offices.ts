import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalBoardOfficeDispatchedSocialEdSupervisorsDistrictOffices: MetricConfig = {
  "key": "prefectural-board-office-dispatched-social-ed-supervisors-district-offices",
  "title": "都道府県の教育委員会事務局の職員数",
  "subtitle": "派遣社会教育主事・教育事務所",
  "description": "都道府県の教育委員会の事務局の教育事務所で働く派遣社会教育主事の数。",
  "note": "各年5月1日現在。教育行政調査は2年に1回。該当する職員がいない都道府県は値が無い。教育事務所は都道府県が地域ごとに置く出先の事務所。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363899",
    "cdCat01": "00000500",
    "cdCat02": "120",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363899"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363922",
        "cdCat01": "00000500",
        "cdCat02": "120",
        "displayName": "地方教育費調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "surveyId": "local-education-expense-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2017
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
