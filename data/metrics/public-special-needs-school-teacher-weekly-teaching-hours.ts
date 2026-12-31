import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSpecialNeedsSchoolTeacherWeeklyTeachingHours: MetricConfig = {
  "key": "public-special-needs-school-teacher-weekly-teaching-hours",
  "title": "公立特別支援学校の教員の週の担当授業時数",
  "description": "公立特別支援学校の本務教員が、1週間に担当する授業時数の平均。",
  "note": "公立特別支援学校の本務教員が対象。教員個人調査の結果で、調査年の時点。時数は授業の単位時間の数。",
  "unit": "単位時間",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259653",
    "cdCat01": "140",
    "cdCat02": "100",
    "cdCat03": "130",
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259653"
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
        "statsDataId": "0003108137",
        "cdCat01": "00000900",
        "cdCat02": "30",
        "cdCat03": "010",
        "cdCat04": "20",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003108137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066709",
        "cdCat01": "00000900",
        "cdCat02": "30",
        "cdCat03": "010",
        "cdCat04": "20",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019598",
        "cdTab": "0000000170",
        "cdCat01": "020",
        "cdCat02": "010",
        "cdCat04": "010",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019598"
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
