import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bonusSkilledLaborPrefecture: MetricConfig = {
  "key": "bonus-skilled-labor-prefecture",
  "title": "技能労務職員（用務員・運転手など） 期末・勤勉手当（ボーナス）",
  "description": "都道府県の技能労務職員1人当たりの期末手当と勤勉手当の合計額。",
  "note": "清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131761",
    "cdTab": "770",
    "cdCat01": "10",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131761"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "2013年の表は岡山県の値が0で、47都道府県がそろうのは2008年の調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2008
  },
  "yearFormat": "calendar",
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
    "isCalculated": false
  },
  "isActive": true
};
