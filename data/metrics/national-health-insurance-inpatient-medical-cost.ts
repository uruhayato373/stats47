import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceInpatientMedicalCost: MetricConfig = {
  "key": "national-health-insurance-inpatient-medical-cost",
  "title": "市町村の国民健康保険の入院医療費の総額",
  "description": "1年間の入院にかかった医療費の合計。",
  "note": "市町村国保の加入者だけの値で、会社の健康保険などは含まない。加入者の多い県ほど総額は大きくなる。",
  "unit": "億円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234174",
    "valueScale": 1e-8,
    "cdCat01": "150",
    "cdCat02": "100",
    "displayName": "医療給付実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234174"
  },
  "denominator": "none",
  "surveyId": "medical-benefit-survey",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2009, 2010, 2011, 2012],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「医療給付実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450389",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2009,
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
