import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const threePersonHouseholdRatio: MetricConfig = {
  "key": "three-person-household-ratio",
  "title": "3人で暮らす世帯の割合",
  "description": "一般世帯のうち世帯人員が3人の世帯が占める割合。",
  "note": "一般世帯が対象で、寮や病院などの施設等の世帯は含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066055",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "03"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066055"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445262",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445262"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411719",
        "cdTab": "6",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0040"
          ],
          "denominatorCodes": [
            "0000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411719"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033809",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033809"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032973",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032973"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032115",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032115"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031310",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031310"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030456",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030456"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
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
