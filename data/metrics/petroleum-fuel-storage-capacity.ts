import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const petroleumFuelStorageCapacity: MetricConfig = {
  "key": "petroleum-fuel-storage-capacity",
  "title": "燃料油の貯油タンクの容量",
  "description": "ガソリン・灯油・軽油・重油などの燃料油を蓄えるタンクの容量。",
  "note": "製油所と油槽所などにある貯油タンクの容量の合計で、実際に入っていた量ではない。",
  "unit": "kl",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003169780",
    "areaRemap": "single-prefecture-region",
    "cdTab": "030",
    "cdCat01": "160",
    "cdCat02": "100",
    "displayName": "石油設備調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003169780"
  },
  "denominator": "none",
  "surveyId": "petroleum-equipment-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースの石油設備調査の貯油タンクの表は、2008年以降は経済産業局の管轄地域の値だけで県別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
