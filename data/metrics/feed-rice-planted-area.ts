import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const feedRicePlantedArea: MetricConfig = {
  "key": "feed-rice-planted-area",
  "title": "飼料用の稲の作付面積",
  "subtitle": "農業経営体の販売用",
  "description": "農家や法人が販売するために家畜のえさにする稲を作付けした面積。",
  "note": "販売目的の作付けに限る。農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926017",
    "cdCat02": "006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926017"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072855",
    "cdCat02": "1006",
    "areaTables": "agri-census-2020-15",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072855"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
