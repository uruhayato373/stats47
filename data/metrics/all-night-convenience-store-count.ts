import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const allNightConvenienceStoreCount: MetricConfig = {
  "key": "all-night-convenience-store-count",
  "title": "24時間営業のコンビニの数",
  "description": "商業統計調査で、終日営業しているコンビニエンスストアの事業所の数。",
  "note": "業態がコンビニエンスストアの事業所のうち、終日営業のもの。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003152295",
    "cdCat01": "0141000",
    "cdCat02": "010040010",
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
        "cdCat02": "010000000",
        "cdCat03": "010040010",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014517"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1999,
        2002,
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014613",
        "cdCat01": "010040010",
        "cdCat02": "020000000",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014613"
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
      1999,
      2002,
      2004,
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
