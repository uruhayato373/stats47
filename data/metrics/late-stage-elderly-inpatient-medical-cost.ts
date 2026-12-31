import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateStageElderlyInpatientMedicalCost: MetricConfig = {
  "key": "late-stage-elderly-inpatient-medical-cost",
  "title": "後期高齢者医療の入院医療費の総額",
  "description": "1年間の入院にかかった医療費の合計。",
  "note": "後期高齢者医療の加入者 (主に75歳以上) だけの値。加入者の多い県ほど総額は大きくなる。",
  "unit": "億円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234222",
    "valueScale": 1e-8,
    "cdCat01": "150",
    "cdCat02": "100",
    "displayName": "医療給付実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234222"
  },
  "denominator": "none",
  "surveyId": "medical-benefit-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2023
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
