import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHighSchoolCapacityFillRate: MetricConfig = {
  "key": "public-high-school-capacity-fill-rate",
  "title": "公立高校の入学定員の充足率",
  "description": "公立の全日制高校の入学定員に対する入学者の割合。100%を下回ると定員割れ。",
  "note": "全日制の本科が対象。入学定員と入学者はその年度の春の入試のもの。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003208480",
    "cdCat02": "020",
    "cdCat03": "02000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0000004000"
      ],
      "denominatorCodes": [
        "0000000010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003208480"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104571",
        "cdCat02": "020",
        "cdCat01": "02000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104571"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065599",
        "cdCat02": "020",
        "cdCat01": "02000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046574",
        "cdCat02": "020",
        "cdCat01": "02000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046574"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003060070",
        "cdCat04": "020",
        "cdCat01": "02000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003060070"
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
        "statsDataId": "0003065599",
        "cdTab": "0000000400",
        "cdCat01": "02000",
        "cdCat02": "020",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018476",
        "cdCat01": "030",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "180"
          ],
          "denominatorCodes": [
            "140"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018476"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020836",
        "cdCat01": "030",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "180"
          ],
          "denominatorCodes": [
            "140"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020836"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003016996",
        "cdCat01": "0000000020",
        "cdCat02": "0000000020",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000003000"
          ],
          "denominatorCodes": [
            "0000001000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003016996"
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
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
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
