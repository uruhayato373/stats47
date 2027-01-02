import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const villageEducationBoardCountSize6: MetricConfig = {
  "key": "village-education-board-count-size-6",
  "title": "村の教育委員会の数",
  "subtitle": "6人制",
  "description": "村に置かれた教育委員会のうち、委員会の区分が「6人制」のものの数。",
  "note": "各年5月1日現在。教育行政調査は2年に1回。該当する教育委員会が無い都道府県は値が無い。「人制」は原表の教育委員会の設置類型の区分。",
  "unit": "委員会",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363900",
    "cdCat01": "00004100",
    "cdCat02": "00000100",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363900"
  },
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "2017年度の表ではこの区分の値がどの都道府県にも無い"
  },
  "surveyId": "local-education-expense-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
