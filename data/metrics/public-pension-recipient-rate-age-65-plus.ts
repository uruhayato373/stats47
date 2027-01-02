import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPensionRecipientRateAge65Plus: MetricConfig = {
  "key": "public-pension-recipient-rate-age-65-plus",
  "title": "65歳以上で公的年金を受け取っている人の割合",
  "description": "65歳以上の人のうち、公的年金を受給している人の割合。",
  "note": "公的年金加入状況等調査の抽出調査による推計値で、住んでいる都道府県で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017042",
    "cdTab": "100",
    "cdCat02": "Y_GE65",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "180"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "公的年金加入状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017042"
  },
  "denominator": "none",
  "surveyId": "public-pension-enrollment-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2013, 2016],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「公的年金加入状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450461",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2013, 2016, 2019]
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
