import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSpecialNeedsSchoolTeacherAged50PlusRate: MetricConfig = {
  "key": "public-special-needs-school-teacher-aged-50-plus-rate",
  "title": "公立特別支援学校の教員に占める50歳以上の割合",
  "description": "公立特別支援学校の本務教員のうち、50歳以上の人の割合。",
  "note": "公立特別支援学校の本務教員が対象。調査年の10月1日現在。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259562",
    "cdCat01": "690",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0450",
        "0460",
        "0470",
        "0480",
        "0490",
        "0500",
        "0510",
        "0520",
        "0530",
        "0540",
        "0550",
        "0560",
        "0570",
        "0580",
        "0590",
        "0600",
        "0610"
      ],
      "denominatorCodes": [
        "0110"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259562"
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
        "statsDataId": "0003107765",
        "cdCat01": "00000900",
        "cdCat02": "30",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "430",
            "440",
            "450",
            "460",
            "470",
            "490",
            "500",
            "510",
            "520",
            "530",
            "550",
            "560",
            "570",
            "580",
            "590",
            "600",
            "610"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107765"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067727",
        "cdCat01": "00000910",
        "cdCat02": "30",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "430",
            "440",
            "450",
            "460",
            "470",
            "490",
            "500",
            "510",
            "520",
            "530",
            "550",
            "560",
            "570",
            "580",
            "590",
            "600",
            "610"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067727"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019506",
        "cdCat01": "060",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "430",
            "440",
            "450",
            "460",
            "470",
            "490",
            "500",
            "510",
            "520",
            "530",
            "550",
            "560",
            "570",
            "580",
            "590",
            "600",
            "610"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019506"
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
