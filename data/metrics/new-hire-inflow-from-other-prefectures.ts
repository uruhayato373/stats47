import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newHireInflowFromOtherPrefectures: MetricConfig = {
  "key": "new-hire-inflow-from-other-prefectures",
  "title": "他の都道府県から移って就職・転職した人の数",
  "description": "1年間にほかの都道府県から移って入職した人の数。",
  "note": "常用労働者が5人以上の事業所の抽出調査の推計値で、事業所がある都道府県で数える。県ごとの値は年による変動が大きい。",
  "unit": "千人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003376365",
    "cdCat01": "110",
    "cdCat02": "100",
    "cdCat03": "100",
    "cdCat04": "100",
    "displayName": "雇用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003376365"
  },
  "denominator": "none",
  "surveyId": "employment-trends-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
