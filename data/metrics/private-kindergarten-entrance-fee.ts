import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateKindergartenEntranceFee: MetricConfig = {
  "key": "private-kindergarten-entrance-fee",
  "title": "私立幼稚園の入園料",
  "subtitle": "今の規格",
  "description": "私立幼稚園に入園する際の入園料。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。2019年10月に無償化が始まる前までの値。入園料を取る私立幼稚園がある市だけの値。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "08317",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "小売物価統計調査でこの銘柄を市ごとに調べるのは、この年までで終わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2018
    ]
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
