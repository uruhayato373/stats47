import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specializedCooperationPharmacyCount: MetricConfig = {
  "key": "specialized-cooperation-pharmacy-count",
  "title": "専門医療機関連携薬局の数",
  "description": "専門医療機関連携薬局の施設数。",
  "note": "値のない県は、認定を受けた薬局が無い県。全国でも数が少なく、1 施設の増減で人口当たりの順位が大きく動く。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066885",
    "cdTab": "1430",
    "cdCat01": "150",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066885"
  },
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
        "unit": "施設/10万人",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
