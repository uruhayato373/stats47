import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurseryKindergartenAttendanceAge1: MetricConfig = {
  "key": "nursery-kindergarten-attendance-age-1",
  "title": "保育園などに通う1歳児の割合",
  "description": "1歳の子のうち、保育園・保育所か認定こども園に通っている子の割合。",
  "note": "ふだん住んでいる県で数える。分母は小学校に入る前の同じ年齢の子で、通園先が分からない子も含む。2010年以前は保育園・保育所に通う子の割合。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450545",
    "cdCat01": "0",
    "cdCat02": "02",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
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
        "cdCat01": "002",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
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
        "cdCat03": "003",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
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
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
