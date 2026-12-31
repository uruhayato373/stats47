import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landAcquisitionCostFromNationalGovernment: MetricConfig = {
  "key": "land-acquisition-cost-from-national-government",
  "title": "国からの用地取得費",
  "subtitle": "都道府県財政",
  "description": "都道府県の普通会計が国から土地を取得するのに使った費用。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173073",
    "cdTab": "103600",
    "cdCat01": "150",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173073"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat の表の2006年度以降は取得の無い県が多く、順位にできない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1994,
    "to": 2005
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
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
