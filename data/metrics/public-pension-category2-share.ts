import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPensionCategory2Share: MetricConfig = {
  "key": "public-pension-category2-share",
  "title": "公的年金加入者に占める会社員・公務員の割合",
  "description": "59歳以下の公的年金の加入者のうち、第2号被保険者（厚生年金に加入する会社員や公務員など）の割合。",
  "note": "公的年金加入状況等調査の抽出調査による推計値で、住んでいる都道府県で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017042",
    "cdTab": "100",
    "cdCat02": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "110"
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
  "years": {
    "from": 2019,
    "to": 2019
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
