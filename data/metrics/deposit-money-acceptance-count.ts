import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const depositMoneyAcceptanceCount: MetricConfig = {
  "key": "deposit-money-acceptance-count",
  "title": "供託金の受け入れ件数",
  "description": "家賃の受け取りを断られた場合や営業の保証などで、法務局が供託金を受け入れた件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003318802",
    "cdTab": "100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "供託統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003318802"
  },
  "denominator": "none",
  "surveyId": "deposit-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
  },
  "yearFormat": "fiscal",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
