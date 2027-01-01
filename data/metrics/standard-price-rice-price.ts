import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const standardPriceRicePrice: MetricConfig = {
  "key": "standard-price-rice-price",
  "title": "指定標準米の価格",
  "description": "調査で「指定標準米」とされた、うるち米の店頭価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。2002年に価格の水準が半分ほどに変わり、それより前は比べられない。調べた市だけの値。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "01005",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "小売物価統計調査でこの銘柄を市ごとに調べるのは、この年までで終わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2002,
      2003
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
