import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const closedEstablishmentRatioLivingAmusement2021: MetricConfig = {
  "key": "closed-establishment-ratio-living-amusement-2021",
  "title": "生活関連サービス業・娯楽業の廃業した事業所の割合",
  "description": "経済センサス‐活動調査で、生活関連サービス業・娯楽業の民営事業所の数に対する、2016年の調査の後に廃業した事業所の数の割合。",
  "note": "分母は2021年の調査時点で存続・新設の事業所の数。年あたりの廃業率ではなく、約5年間の廃業の数を比べたもの。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005659",
    "cdTab": "102-2021",
    "cdCat01": "N",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005659"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
