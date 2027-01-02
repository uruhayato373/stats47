import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const informationProcessingHeadquarteredCompanyCount: MetricConfig = {
  "key": "information-processing-headquartered-company-count",
  "title": "情報処理・提供サービス業の本社企業数",
  "description": "情報通信業基本調査で、情報処理・提供サービス業を営み、その県に本社を置く企業の数。",
  "note": "本社の所在地で数える。調査の対象になる企業（一定規模以上の企業や通信・放送の事業者）の数で、すべての企業の数ではない。",
  "unit": "社",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003174680",
    "cdTab": "100",
    "cdCat01": "160",
    "displayName": "情報通信業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
  },
  "denominator": "none",
  "surveyId": "information-communications-industry-survey",
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2021年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2018, 2019, 2020, 2021],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "総務省「情報通信業基本調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200357",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2010,
    "to": 2021
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
