import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hopMutualAidPayoutAmount: MetricConfig = {
  "key": "hop-mutual-aid-payout-amount",
  "title": "ホップの共済で支払われた共済金",
  "description": "ホップの被害に対して支払われた畑作物共済の共済金の総額。",
  "note": "加入する農家がある県だけの値。畑作物共済（畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003366402",
    "cdCat01": "400",
    "cdCat02": "230",
    "cdCat03": "100",
    "valueScale": 0.0001,
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
  },
  "denominator": "none",
  "surveyId": "field-crop-mutual-aid-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016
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
