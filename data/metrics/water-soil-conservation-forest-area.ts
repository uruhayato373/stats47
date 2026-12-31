import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const waterSoilConservationForestArea: MetricConfig = {
  "key": "water-soil-conservation-forest-area",
  "title": "水や土を守るための森林の面積",
  "description": "森林計画で水土保全林 (水を蓄え、土砂の流出を防ぐことを重視する森林) に区分された面積。",
  "note": "2005年の市区町村への調査の値。森林計画の対象の現況森林面積。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279493",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "100",
    "cdCat02": "110",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279493"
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
