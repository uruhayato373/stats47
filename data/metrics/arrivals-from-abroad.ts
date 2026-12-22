import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const arrivalsFromAbroad: MetricConfig = {
  "key": "arrivals-from-abroad",
  "title": "国外からの転入者数",
  "subtitle": "日本人と外国人の合計",
  "description": "1年間に国外から転入し、住民票を届け出た人の数。帰国した日本人と、新しく来た外国人を含む。",
  "note": "住民票の届出にもとづく。届出をせずに出国した人は職権消除に入り、この値には含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "63000",
    "cdTab": "15",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423029"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003423029",
    "cdCat01": "0",
    "cdCat02": "63000",
    "cdTab": "15",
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
        "metric": "arrivals-from-abroad-foreign",
        "label": "外国人"
      }
    ]
  },
  "surveyId": "resident-registry-migration-report",
  "isActive": true,
};
