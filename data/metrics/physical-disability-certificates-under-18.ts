import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const physicalDisabilityCertificatesUnder18: MetricConfig = {
  "key": "physical-disability-certificates-under-18",
  "title": "身体障害者手帳を持つ18歳未満の子どもの数",
  "description": "身体障害者手帳の交付を受けている18歳未満の人の数。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J120002",
    "displayName": "社会・人口統計体系",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000010110"
  },
  "denominator": "none",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "e-Stat のデータベースに2007年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1975,
    "to": 2007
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
