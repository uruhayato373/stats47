import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonInvestedAgriCooperativeCount: MetricConfig = {
  "key": "non-invested-agri-cooperative-count",
  "title": "出資のない農業協同組合の数",
  "description": "組合員の出資を受けない非出資の農業協同組合の数。",
  "note": "各年3月31日現在の数。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066880",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合等現在数統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066880"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-count-statistics",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001887883",
        "cdCat02": "010",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合等現在数統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001887883"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
