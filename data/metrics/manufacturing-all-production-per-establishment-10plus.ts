import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingAllProductionPerEstablishment10plus: MetricConfig = {
  "key": "manufacturing-all-production-per-establishment-10plus",
  "title": "製造業の1事業所当たりの生産額",
  "subtitle": "従業者10人以上の事業所",
  "description": "経済センサス‐活動調査による、従業者10人以上の製造業の事業所1か所当たりの生産額。",
  "note": "従業者10人以上の事業所の値。2011年の1年間の値。値が伏せられた都道府県は順位に含まれない。",
  "unit": "万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389796",
    "cdCat01": "400",
    "cdCat02": "000",
    "cdCat03": "1750",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389796"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
