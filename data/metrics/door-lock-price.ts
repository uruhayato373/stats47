import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const doorLockPrice: MetricConfig = {
  "key": "door-lock-price",
  "title": "錠前の価格",
  "subtitle": "住宅修繕用の錠",
  "description": "戸やドアに取り付ける錠の価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。数量や規格は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "03124",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "小売物価統計調査の動向編の表で、この品目の値があるのは2016年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2016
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
