import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const productionProcessWorkerRate: MetricConfig = {
  "key": "production-process-worker-rate",
  "title": "生産工程の仕事に就く人の割合",
  "subtitle": "就業者に占める割合",
  "description": "15歳以上の就業者のうち、生産工程従事者（製品の製造・加工・検査など）が占める割合。",
  "note": "住んでいる県で数える。分類不能の職業を含む就業者全体に対する割合。職業が不詳の人を補って計算した値ではない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003410411",
    "timeScope": "annual",
    "cdTab": "2020_45",
    "cdCat01": "180",
    "cdCat02": "100",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003410411"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450714",
    "cdCat01": "0",
    "cdCat02": "H",
    "cdTab": "2020_45",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450714"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2005,
    "to": 2020
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "census",
  "isActive": true,
};
