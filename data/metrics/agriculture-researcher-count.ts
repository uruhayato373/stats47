import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureResearcherCount: MetricConfig = {
  "key": "agriculture-researcher-count",
  "title": "農業分野の公設試験場の研究職員数",
  "description": "都道府県の試験研究機関で農業分野の研究を担当する研究職員の数。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388230",
    "cdTab": "140",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat03": "120",
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388230"
  },
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の同じ項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
