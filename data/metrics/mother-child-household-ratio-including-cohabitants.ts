import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const motherChildHouseholdRatioIncludingCohabitants: MetricConfig = {
  "key": "mother-child-household-ratio-including-cohabitants",
  "title": "母子世帯の割合",
  "subtitle": "祖父母などとの同居を含む",
  "description": "一般世帯のうち、母子世帯（祖父母などの他の世帯員がいる世帯も含む）が占める割合。",
  "note": "未婚・死別・離別の母と20歳未満の子がいる世帯を数える。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065985",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "R3"
      ],
      "denominatorCodes": [
        "0"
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
            "R3"
          ],
          "denominatorCodes": [
            "0"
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
            "0360"
          ],
          "denominatorCodes": [
            "0000"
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
            "0350"
          ],
          "denominatorCodes": [
            "0010"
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
        "statsDataId": "0003032309",
        "cdTab": "6",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "0010"
          ],
          "numeratorCodes": [
            "0350"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032309"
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
    "colorScheme": "interpolateReds",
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
