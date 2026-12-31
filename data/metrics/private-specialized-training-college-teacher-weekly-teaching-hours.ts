import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateSpecializedTrainingCollegeTeacherWeeklyTeachingHours: MetricConfig = {
  "key": "private-specialized-training-college-teacher-weekly-teaching-hours",
  "title": "私立専修学校の教員の週の担当授業時数",
  "description": "私立専修学校の本務教員の週の担当授業時数の平均。",
  "note": "私立専修学校の本務教員が対象。調査年の時点。",
  "unit": "単位時間",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003293500",
    "cdCat01": "120",
    "cdCat02": "170",
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003293500"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003108261",
        "cdCat01": "00001700",
        "cdCat02": "40",
        "cdCat03": "20",
        "areaAxis": {
          "axis": "cat06",
          "scheme": "name"
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003108261"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067911",
        "cdCat01": "00001700",
        "cdCat02": "40",
        "cdCat03": "20",
        "areaAxis": {
          "axis": "cat06",
          "scheme": "name"
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067911"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019818",
        "cdTab": "0000000160",
        "cdCat02": "010",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019818"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2013,
      2016
    ]
  },
  "yearFormat": "fiscal",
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
