import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleMotherHouseholdPublicRentalRate: MetricConfig = {
  "key": "single-mother-household-public-rental-rate",
  "title": "公営住宅に住む母子世帯の割合",
  "description": "住宅に住む母子世帯のうち、都道府県や市町村の公営住宅に住む世帯の割合。",
  "note": "未婚・死別・離別の母と20歳未満の子だけの世帯が対象。祖父母などと同居する世帯は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066034",
    "cdTab": "2025_16",
    "cdCat01": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "112"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066034"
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
        "statsDataId": "0003445228",
        "cdTab": "2020_16",
        "cdCat01": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "112"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445228"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033287",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033287"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034187",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034187"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052159",
        "cdTab": "040",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052159"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193621",
        "cdTab": "040",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0080"
          ],
          "denominatorCodes": [
            "0033"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193621"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032496",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "001"
          ],
          "numeratorCodes": [
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032496"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031504",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "001"
          ],
          "numeratorCodes": [
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031504"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
