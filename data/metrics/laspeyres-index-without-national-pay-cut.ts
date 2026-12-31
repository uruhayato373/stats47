import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const laspeyresIndexWithoutNationalPayCut: MetricConfig = {
  "key": "laspeyres-index-without-national-pay-cut",
  "title": "ラスパイレス指数の参考値（国の給与減額がない場合）",
  "description": "国家公務員の給与の時限的な減額がなかったものとして計算した、都道府県の一般行政職のラスパイレス指数。",
  "note": "2013年の調査は国家公務員の給与が時限的に減額されていたため、通常の指数とは別に参考値が公表された。各年4月1日時点の調査。",
  "unit": "指数",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131977",
    "cdTab": "110",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131977"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの表は2013年の調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
