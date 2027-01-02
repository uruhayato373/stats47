import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceOutpatientCirculatoryCostShare: MetricConfig = {
  "key": "national-health-insurance-outpatient-circulatory-cost-share",
  "title": "国保の通院医療費のうち高血圧や心臓病などの循環器の病気の割合",
  "description": "市町村の国民健康保険の通院の医療費のうち、高血圧や心臓病などの循環器の病気にかかった分の割合。",
  "note": "市町村国保の加入者だけの値で、会社の健康保険などは含まない。病気の分け方は主な傷病による。通院は調剤や歯科を含まない。岐阜県は病気ごとの割合がどの分類でも他県と離れていて、病名の付け方や集計の違いが影響している可能性がある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234856",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234856"
  },
  "denominator": "none",
  "surveyId": "medical-benefit-survey",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2011, 2012],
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
    "years": [2011, 2012, 2014, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023]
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
