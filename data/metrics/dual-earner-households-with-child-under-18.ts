import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dualEarnerHouseholdsWithChildUnder18: MetricConfig = {
  "key": "dual-earner-households-with-child-under-18",
  "title": "子どもが18歳未満の共働き世帯数",
  "description": "いちばん下の子が18歳未満で、夫婦がともに働いている世帯の数。",
  "note": "国勢調査で夫も妻も就業者の夫婦がいる一般世帯を数える。",
  "unit": "世帯",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450557",
    "cdCat01": "0",
    "cdCat02": "1",
    "cdCat03": "2",
    "cdCat05": "1",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450557"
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
        "statsDataId": "0003177100",
        "cdTab": "630",
        "cdCat01": "00710",
        "cdCat02": "0010",
        "cdCat03": "0010",
        "cdCat05": "0010",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0030",
            "0040",
            "0050",
            "0060",
            "0070",
            "0080",
            "0090",
            "0100",
            "0110",
            "0120",
            "0130",
            "0140",
            "0150",
            "0160",
            "0170",
            "0180",
            "0190",
            "0200"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177100"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052150",
        "cdTab": "630",
        "cdCat01": "00710",
        "cdCat03": "001",
        "cdCat04": "001",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033162",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "000",
        "cdCat05": "001",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033162"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033976",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "001",
        "cdCat04": "000",
        "cdCat06": "001",
        "axisSum": {
          "axis": "cat05",
          "codes": [
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033976"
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
    "colorScheme": "interpolateOranges",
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
