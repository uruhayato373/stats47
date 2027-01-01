import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeSalesFloorRetailShare: MetricConfig = {
  "key": "large-sales-floor-retail-share",
  "title": "売場面積1,000㎡以上の小売店の割合",
  "description": "商業統計調査の小売業の事業所のうち、売場面積が1,000平方メートル以上の事業所の割合。",
  "note": "分母には売場面積が分からない事業所も含む。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149500",
    "cdCat01": "0010200",
    "cdCat03": "2",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010010090",
        "010010100",
        "010010110",
        "010010120"
      ],
      "denominatorCodes": [
        "010010000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149500"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014354",
        "cdCat01": "010000000",
        "cdCat03": "2",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010010090",
            "010010100",
            "010010110",
            "010010120"
          ],
          "denominatorCodes": [
            "010010000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014354"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2014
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
