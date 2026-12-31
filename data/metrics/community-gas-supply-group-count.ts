import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityGasSupplyGroupCount: MetricConfig = {
  "key": "community-gas-supply-group-count",
  "title": "簡易ガスを供給する団地などの数",
  "description": "簡易ガス事業が導管でガスを送っている区域（供給地点群）の数。",
  "note": "簡易ガスは、ボンベなどにためたLPガスを団地などの区域に導管で送る事業。",
  "unit": "地点群",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225543",
    "cdCat01": "10",
    "displayName": "ガス事業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225543"
  },
  "denominator": "none",
  "surveyId": "gas-business-production-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに、ガス事業生産動態統計調査の簡易ガスの2017年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2017
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
        "unit": "地点群/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
