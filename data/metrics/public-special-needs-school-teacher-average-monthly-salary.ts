import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSpecialNeedsSchoolTeacherAverageMonthlySalary: MetricConfig = {
  "key": "public-special-needs-school-teacher-average-monthly-salary",
  "title": "公立特別支援学校の教員の平均給料月額",
  "description": "公立特別支援学校の本務教員の給料月額の平均。",
  "note": "公立特別支援学校の本務教員が対象。教員個人調査の結果で、調査年の時点。給料は本俸で、手当は含まない。",
  "unit": "千円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259653",
    "cdCat01": "140",
    "cdCat02": "100",
    "cdCat03": "140",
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
        "cdCat04": "30",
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
        "cdCat04": "30",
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
        "statsDataId": "0003019599",
        "cdTab": "0000000120",
        "cdCat01": "020",
        "cdCat02": "010",
        "cdCat04": "010",
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019599"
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
