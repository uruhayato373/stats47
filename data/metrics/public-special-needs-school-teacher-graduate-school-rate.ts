import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSpecialNeedsSchoolTeacherGraduateSchoolRate: MetricConfig = {
  "key": "public-special-needs-school-teacher-graduate-school-rate",
  "title": "公立特別支援学校の教員に占める大学院修了者の割合",
  "description": "公立特別支援学校の本務教員のうち、大学院を修了した人の割合。",
  "note": "公立特別支援学校の本務教員が対象。調査年の時点の学歴構成。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003321722",
    "cdCat03": "140",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120",
        "160"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003321722"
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
        "statsDataId": "0003108117",
        "cdCat02": "00000900",
        "cdCat03": "30",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "030",
            "070"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003108117"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070169",
        "cdCat02": "00000900",
        "cdCat03": "30",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "030",
            "070"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070169"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019601",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "030",
            "070"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019601"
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
