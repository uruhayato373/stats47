import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realEstateRegistrationLicenseTaxAmount: MetricConfig = {
  "key": "real-estate-registration-license-tax-amount",
  "title": "不動産登記の登録免許税の納付額",
  "description": "土地と建物の登記で納められた登録免許税の合計。",
  "note": "登記を扱った法務局の管轄で数える。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "百万円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003281491",
    "valueScale": 0.001,
    "cdCat01": "110",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003281491"
  },
  "denominator": "none",
  "surveyId": "registration-statistics",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
