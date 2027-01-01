import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const departuresAbroadJapanese: MetricConfig = {
  "key": "departures-abroad-japanese",
  "title": "国外への転出者数",
  "subtitle": "日本人",
  "description": "1年間に国外へ転出し、住民票を届け出た日本人の数。",
  "note": "海外赴任や留学などで国外へ移った人が中心。届出をせずに出国した人は含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "64000",
    "cdTab": "16",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423029"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "64000",
    "cdTab": "16",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423029"
  },
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2025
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
