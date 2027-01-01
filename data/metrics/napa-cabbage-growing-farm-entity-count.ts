import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const napaCabbageGrowingFarmEntityCount: MetricConfig = {
  "key": "napa-cabbage-growing-farm-entity-count",
  "title": "はくさいを作る農業経営体の数",
  "description": "販売するためにはくさいを作る農家や法人の数。",
  "note": "販売目的の作付けに限る。農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168862",
    "cdCat01": "009",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168862"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072859",
    "cdCat02": "1009",
    "areaTables": "agri-census-2020-19",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072859"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002072859",
        "cdCat02": "1009",
        "areaTables": "agri-census-2020-19",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002072859"
      },
      "reason": "2020年の県の値は、市町村別統計の県の計の行にある。県の表が無い1県は値なし",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2015,
      2020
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
