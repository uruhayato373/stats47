import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateStageElderlyOutpatientCirculatoryCostShare: MetricConfig = {
  "key": "late-stage-elderly-outpatient-circulatory-cost-share",
  "title": "後期高齢者の通院医療費のうち高血圧や心臓病などの循環器の病気の割合",
  "description": "後期高齢者医療の通院の医療費のうち、高血圧や心臓病などの循環器の病気にかかった分の割合。",
  "note": "後期高齢者医療の加入者 (主に75歳以上) だけの値。病気の分け方は主な傷病による。通院は調剤や歯科を含まない。岐阜県は病気ごとの割合がどの分類でも他県と離れていて、病名の付け方や集計の違いが影響している可能性がある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234860",
    "cdCat02": "100",
    "cdCat03": "120",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "690"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "医療給付実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234860"
  },
  "denominator": "none",
  "surveyId": "medical-benefit-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
