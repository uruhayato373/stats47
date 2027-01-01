import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const secondaryIndustryWorkersAged65PlusShare: MetricConfig = {
  "key": "secondary-industry-workers-aged-65-plus-share",
  "title": "鉱業・建設業・製造業で働く人に占める65歳以上の割合",
  "description": "第2次産業（鉱業・建設業・製造業）の就業者のうち65歳以上の人の割合。",
  "note": "働く場所ではなく住んでいる県で数える。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450705",
    "cdCat01": "0",
    "cdCat02": "R2",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "R2"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450705"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175081",
        "cdTab": "340",
        "cdCat01": "00710",
        "cdCat02": "0000",
        "cdCat03": "3580",
        "cdCat04": "0000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "1770"
          ],
          "denominatorCodes": [
            "0000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175081"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052126",
        "cdTab": "340",
        "cdCat01": "00710",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat05": "401",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "565"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052126"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010106",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "F2213"
          ],
          "denominatorCodes": [
            "F2211"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010106",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "F2213"
          ],
          "denominatorCodes": [
            "F2211"
          ]
        },
        "displayName": "社会・人口統計体系",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010106",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "F2213"
          ],
          "denominatorCodes": [
            "F2211"
          ]
        },
        "displayName": "社会・人口統計体系",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010106",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "F2213"
          ],
          "denominatorCodes": [
            "F2211"
          ]
        },
        "displayName": "社会・人口統計体系",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020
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
