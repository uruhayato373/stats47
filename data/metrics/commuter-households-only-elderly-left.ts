import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commuterHouseholdsOnlyElderlyLeft: MetricConfig = {
  "key": "commuter-households-only-elderly-left",
  "title": "通勤・通学で高齢者だけが残る世帯数",
  "description": "通勤者・通学者がいる世帯のうち、通勤・通学していない世帯員が65歳以上の人だけの世帯の数。",
  "note": "住宅に住む一般世帯が対象。通勤・通学していない人の顔ぶれで世帯を分けたもので、実際に日中在宅しているかは調べていない。自宅で働く人は通勤者に含まない。通勤者・通学者が1人以上いる世帯だけを数える。",
  "unit": "世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003454520",
    "cdCat01": "1",
    "cdCat03": "21",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "2",
        "3",
        "4",
        "5"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003454520"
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
        "statsDataId": "0003193880",
        "cdTab": "530",
        "cdCat01": "00710",
        "cdCat03": "0070",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0020",
            "0030",
            "0040",
            "0050"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193880"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067236",
        "cdTab": "530",
        "cdCat01": "00710",
        "cdCat02": "007",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "002",
            "003",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067236"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034143",
        "cdCat01": "00700",
        "cdCat03": "007",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "002",
            "003",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034143"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033241",
        "cdCat01": "00700",
        "cdCat03": "007",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "002",
            "003",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033241"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032443",
        "cdCat02": "007",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "002",
            "003",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032443"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "世帯/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
