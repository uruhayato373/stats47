import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const concentratedSludgeVolume: MetricConfig = {
  "key": "concentrated-sludge-volume",
  "title": "下水などの処理で出た濃縮汚泥の量",
  "description": "下水などの処理で出た汚泥を濃縮した段階の、1年度の量。",
  "note": "産業廃棄物の汚泥の排出量を推計するための基礎の値。",
  "unit": "m³",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225893",
    "cdTab": "1000",
    "displayName": "産業廃棄物排出・処理状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225893"
  },
  "denominator": "none",
  "surveyId": "industrial-waste-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
