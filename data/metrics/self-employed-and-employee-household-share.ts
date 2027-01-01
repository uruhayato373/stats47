import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const selfEmployedAndEmployeeHouseholdShare: MetricConfig = {
  "key": "self-employed-and-employee-household-share",
  "title": "自営業の人と雇われる人がいる世帯の割合",
  "description": "就業者のいる世帯のうち、農林漁業以外の自営業で働く人と雇われて働く人の両方がいる世帯の割合。",
  "note": "一般世帯のうち就業者がいる世帯を分母にする。就業者がいない世帯と、就業者はいるが仕事の内容が分からず分類できない世帯は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450637",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "33",
        "34"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450637"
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
        "statsDataId": "0003193661",
        "cdTab": "6",
        "cdCat01": "00710",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0120",
            "0130"
          ],
          "denominatorCodes": [
            "0010",
            "0040",
            "0090"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193661"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067231",
        "cdTab": "6",
        "cdCat01": "00710",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "012",
            "013"
          ],
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067231"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034199",
        "cdCat01": "00700",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "012",
            "013"
          ],
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034199"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033301",
        "cdCat01": "00700",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "038",
            "043"
          ],
          "denominatorCodes": [
            "001",
            "008",
            "026"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033301"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031283",
        "cdCat02": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "012",
            "013"
          ],
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032389",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ],
          "numeratorCodes": [
            "012",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032389"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030208",
        "cdCat01": "00700",
        "cdCat03": "001",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ],
          "numeratorCodes": [
            "012",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030208"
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
        "statsDataId": "0000030938",
        "cdCat01": "00700",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "001",
            "004",
            "009"
          ],
          "numeratorCodes": [
            "012",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030938"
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
