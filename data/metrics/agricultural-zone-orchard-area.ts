import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalZoneOrchardArea: MetricConfig = {
  "key": "agricultural-zone-orchard-area",
  "title": "農業用に指定された区域の樹園地の面積",
  "description": "農業振興地域のうち農用地区域に指定された樹園地の面積。",
  "note": "2005年の市区町村への調査の値。農用地区域は市町村が農業に使う土地として指定し、転用を原則認めない区域。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279488",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "280",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279488"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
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
