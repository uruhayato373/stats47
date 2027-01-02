import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalSkilledLaborAverageAgeTelephoneOperators: MetricConfig = {
  "key": "municipal-skilled-labor-average-age-telephone-operators",
  "title": "技能労務職員（用務員・運転手など） 平均年齢",
  "subtitle": "電話交換手",
  "description": "市区町村の技能労務職員のうち電話交換手の平均年齢。",
  "note": "市区町村の値だけで、政令指定都市は含まない。清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。原表は該当する職員がいない市区町村を0としている。職員が少ない一部の市区町村は秘匿されている。値が0でない市区町村はごく一部。各年4月1日時点の調査。",
  "unit": "歳",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003133004",
    "cdTab": "530",
    "cdCat01": "70",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003133004"
  },
  "surveyId": "local-public-employee-salary",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2013
    ]
  },
  "yearFormat": "calendar",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの市区町村の表でこの項目があるのは2013年の調査だけ"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "groupKey": "local-public-employee-skilled-labor-average-age",
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
