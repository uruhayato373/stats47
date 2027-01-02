import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateStageElderlyThreeOrMoreProvidersShare: MetricConfig = {
  "key": "late-stage-elderly-three-or-more-providers-share",
  "title": "後期高齢者のうち3か所以上の医療機関にかかる人の割合",
  "description": "後期高齢者医療で通院した加入者のうち、3か所以上の医療機関にかかった人の割合。",
  "note": "後期高齢者医療の加入者 (主に75歳以上) だけの値。1か月分の受診で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234513",
    "cdCat02": "100",
    "cdCat03": "340",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "140",
        "150",
        "160"
      ]
    },
    "displayName": "医療給付実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234513"
  },
  "denominator": "none",
  "surveyId": "medical-benefit-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2020年度以降の値は0〜1の小数1桁に丸められていて県の差が分からない"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2010, 2011, 2012],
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
    "years": [2010, 2011, 2012, 2018]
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
