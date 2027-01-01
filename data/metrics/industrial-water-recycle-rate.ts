import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialWaterRecycleRate: MetricConfig = {
  "key": "industrial-water-recycle-rate",
  "title": "工業用水の回収率",
  "description": "製造業の事業所が使った淡水のうち、回収して繰り返し使った水の割合。",
  "note": "従業者30人以上の事業所が対象。2011年と2016年は経済センサス‐活動調査の値。",
  "unit": "％",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003144197",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "080010015"
      ],
      "denominatorCodes": [
        "080010000"
      ]
    },
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003144197"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003133036",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "080010015"
          ],
          "denominatorCodes": [
            "080010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003133036"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097883",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "070010015"
          ],
          "denominatorCodes": [
            "070010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097883"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094749",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "070010015"
          ],
          "denominatorCodes": [
            "070010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094749"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085466",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "070010015"
          ],
          "denominatorCodes": [
            "070010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085466"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031582",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "070010015"
          ],
          "denominatorCodes": [
            "070010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031582"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014156",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "070010015"
          ],
          "denominatorCodes": [
            "070010000"
          ]
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014156"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389786",
        "cdCat02": "1750",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389786"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389417",
        "cdCat02": "01490",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389417"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年より後の工業統計調査のこの項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
