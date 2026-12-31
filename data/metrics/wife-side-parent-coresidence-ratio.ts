import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wifeSideParentCoresidenceRatio: MetricConfig = {
  "key": "wife-side-parent-coresidence-ratio",
  "title": "妻の親と同居する割合",
  "subtitle": "親と同居する夫婦のうち",
  "description": "親と同居している夫婦の世帯のうち、同居相手が妻の親である世帯の割合。",
  "note": "夫の親か妻の親かを特定できない世帯は分母と分子から除く。世帯主との続き柄から判定している。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065985",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12012",
        "12022",
        "12032",
        "12042",
        "12072",
        "12082"
      ],
      "denominatorCodes": [
        "12011",
        "12012",
        "12021",
        "12022",
        "12031",
        "12032",
        "12041",
        "12042",
        "12071",
        "12072",
        "12081",
        "12082"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065985"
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
        "statsDataId": "0003445178",
        "cdCat01": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "12012",
            "12022",
            "12032",
            "12042",
            "12072",
            "12082"
          ],
          "denominatorCodes": [
            "12011",
            "12012",
            "12021",
            "12022",
            "12031",
            "12032",
            "12041",
            "12042",
            "12071",
            "12072",
            "12081",
            "12082"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445178"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149403",
        "cdTab": "6",
        "cdCat01": "00710",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0100",
            "0130",
            "0160",
            "0190",
            "0240",
            "0270"
          ],
          "denominatorCodes": [
            "0090",
            "0100",
            "0120",
            "0130",
            "0150",
            "0160",
            "0180",
            "0190",
            "0230",
            "0240",
            "0260",
            "0270"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149403"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038599",
        "cdTab": "6",
        "cdCat01": "00710",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0110",
            "0140",
            "0170",
            "0200",
            "0250",
            "0280"
          ],
          "denominatorCodes": [
            "0100",
            "0110",
            "0130",
            "0140",
            "0160",
            "0170",
            "0190",
            "0200",
            "0240",
            "0250",
            "0270",
            "0280"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038599"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033818",
        "cdCat03": "001",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010",
            "013",
            "016",
            "019",
            "024",
            "027"
          ],
          "denominatorCodes": [
            "009",
            "010",
            "012",
            "013",
            "015",
            "016",
            "018",
            "019",
            "023",
            "024",
            "026",
            "027"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033818"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032982",
        "cdCat03": "001",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010",
            "013",
            "016",
            "019",
            "024",
            "027"
          ],
          "denominatorCodes": [
            "009",
            "010",
            "012",
            "013",
            "015",
            "016",
            "018",
            "019",
            "023",
            "024",
            "026",
            "027"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032242",
        "cdCat03": "001",
        "cdCat01": "00700",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010",
            "013",
            "016",
            "019",
            "024",
            "027"
          ],
          "denominatorCodes": [
            "009",
            "010",
            "012",
            "013",
            "015",
            "016",
            "018",
            "019",
            "023",
            "024",
            "026",
            "027"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032242"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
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
