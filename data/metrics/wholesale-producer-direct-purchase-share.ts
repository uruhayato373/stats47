import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wholesaleProducerDirectPurchaseShare: MetricConfig = {
  "key": "wholesale-producer-direct-purchase-share",
  "title": "卸売の仕入れに占める生産者からの直接仕入れの割合",
  "description": "商業統計調査の卸売業の仕入先のうち、生産業者（親会社を含む）から仕入れた分の構成比。",
  "note": "法人の事業所が対象。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149504",
    "cdCat01": "0031050",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010030100",
        "010030200"
      ],
      "denominatorCodes": [
        "010000000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149504"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014358",
        "cdCat01": "030000000",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010030010",
            "010030020"
          ],
          "denominatorCodes": [
            "010000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014358"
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
