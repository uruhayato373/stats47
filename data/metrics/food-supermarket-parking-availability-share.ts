import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodSupermarketParkingAvailabilityShare: MetricConfig = {
  "key": "food-supermarket-parking-availability-share",
  "title": "来客用の駐車場がある食料品スーパーの割合",
  "description": "商業統計調査の食料品スーパーの事業所のうち、来客用の駐車場（専用または共用）がある事業所の割合。",
  "note": "駐車場の有無は商業統計調査の回答による。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003152295",
    "cdCat02": "010030020",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0141100"
      ],
      "denominatorCodes": [
        "0141000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003152295"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014517",
        "cdCat01": "020000000",
        "cdCat03": "010030020",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "010010000"
          ],
          "denominatorCodes": [
            "010000000"
          ]
        },
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014517"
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
