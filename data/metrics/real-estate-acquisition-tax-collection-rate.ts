import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realEstateAcquisitionTaxCollectionRate: MetricConfig = {
  "key": "real-estate-acquisition-tax-collection-rate",
  "title": "不動産取得税の徴収率",
  "subtitle": "都道府県財政",
  "description": "不動産取得税の調定額のうち収入した額の割合。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173108",
    "cdTab": "100100",
    "cdCat03": "270",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "180"
      ],
      "denominatorCodes": [
        "130"
      ]
    },
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173108"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2017
  },
  "yearFormat": "fiscal",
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
