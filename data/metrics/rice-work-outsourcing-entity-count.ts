import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceWorkOutsourcingEntityCount: MetricConfig = {
  "key": "rice-work-outsourcing-entity-count",
  "title": "稲作の作業を人に任せる農業経営体の数",
  "description": "農業経営体のうち、水稲の作業の全部か一部をほかに委託したものの数。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168867",
    "cdCat01": "001",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168867"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061377",
        "cdCat01": "001",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061377"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061377",
        "cdCat01": "001",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061377"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "2020年調査の公表表には、作業を委託した側の経営体の集計が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015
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
