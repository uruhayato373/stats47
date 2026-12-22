import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const departuresAbroad: MetricConfig = {
  "key": "departures-abroad",
  "title": "国外への転出者数",
  "subtitle": "日本人と外国人の合計",
  "description": "1年間に国外へ転出する届出をした人の数。",
  "note": "住民票の届出にもとづく。届出をせずに出国した人は職権消除に入り、この値には含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "63000",
    "cdTab": "16",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423029"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "63000",
    "cdTab": "16",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423029"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2025
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "departures-abroad-foreign",
        "label": "外国人"
      }
    ]
  },
  "surveyId": "resident-registry-migration-report",
  "isActive": true,
};
