import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const universityEntrantsGoingToTokyoAreaShare: MetricConfig = {
  "key": "university-entrants-going-to-tokyo-area-share",
  "title": "大学進学者のうち東京圏（1都3県）の大学に入る割合",
  "description": "その都道府県の高校を出て大学に入学した人のうち、東京圏（1都3県）にある大学に入学した人の割合。",
  "note": "値は出身高校のある都道府県のもの。浪人して入学した人も含む。東京圏の4都県の高校は、自県や近くの都県の大学への入学も含む。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003192901",
    "cdCat01": "00000",
    "axisRatio": {
      "axis": "area",
      "numeratorCodes": [
        "11000",
        "12000",
        "13000",
        "14000"
      ],
      "denominatorCodes": [
        "00000"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003192901"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143127",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143127"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106328",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106328"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003073924",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003073924"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048319",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048319"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003073924",
        "cdCat01": "00000",
        "cdTab": "0000000420",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003073924"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003023902",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003023902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022964",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "area",
          "numeratorCodes": [
            "11000",
            "12000",
            "13000",
            "14000"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022964"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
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
