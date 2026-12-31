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
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2017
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
