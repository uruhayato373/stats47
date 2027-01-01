import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const outOfPrefectureHeadOfficeEmployeeShare: MetricConfig = {
  "key": "out-of-prefecture-head-office-employee-share",
  "title": "県外に本社がある事業所で働く人の割合",
  "description": "民営事業所で働く人のうち、本所・本社・本店がほかの都道府県にある支所・支店で働く人の割合。",
  "note": "外国の会社、法人でない団体は含まない。2024年は雇用者のいない個人経営の事業所を含まず、2021年までは含むので、前後をそのまま比べられない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040099",
    "cdTab": "103-2024",
    "cdCat01": "AR",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "32"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040099"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005665",
        "cdTab": "113-2021",
        "cdCat01": "AR",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "32"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005665"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218700",
        "cdTab": "005",
        "cdCat02": "00010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003111189",
        "cdTab": "004",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111189"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2016,
      2021,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
