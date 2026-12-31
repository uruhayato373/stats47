import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurseryKindergartenAttendanceAge3: MetricConfig = {
  "key": "nursery-kindergarten-attendance-age-3",
  "title": "幼稚園か保育園などに通う3歳児の割合",
  "description": "3歳の子のうち、幼稚園・保育園・認定こども園のいずれかに通っている子の割合。",
  "note": "ふだん住んでいる県で数える。分母は小学校に入る前の同じ年齢の子で、通園先が分からない子も含む。幼稚園、保育園・保育所、認定こども園のいずれかに通う子を数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450545",
    "cdCat01": "0",
    "cdCat02": "04",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "21",
        "22",
        "23"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450545"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052137",
        "cdCat01": "004",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "007",
            "008"
          ],
          "denominatorCodes": [
            "006"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033154",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "005",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "007",
            "008"
          ],
          "denominatorCodes": [
            "006"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033154"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031589",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "005",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031589"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030138",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "003",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030138"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1980,
      1990,
      2000,
      2010,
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
