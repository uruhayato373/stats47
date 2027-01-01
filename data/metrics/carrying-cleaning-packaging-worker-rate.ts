import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const carryingCleaningPackagingWorkerRate: MetricConfig = {
  "key": "carrying-cleaning-packaging-worker-rate",
  "title": "運搬・清掃・包装の仕事に就く人の割合",
  "subtitle": "就業者に占める割合",
  "description": "15歳以上の就業者のうち、運搬・清掃・包装等従事者が占める割合。",
  "note": "住んでいる県で数える。分類不能の職業を含む就業者全体に対する割合。職業が不詳の人を補って計算した値ではない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003410411",
    "cdTab": "2020_45",
    "cdCat01": "210",
    "cdCat02": "100",
    "timeScope": "annual",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003410411"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450714",
    "cdCat01": "0",
    "cdCat02": "K",
    "cdTab": "2020_45",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450714"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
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
