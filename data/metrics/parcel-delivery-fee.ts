import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const parcelDeliveryFee: MetricConfig = {
  "key": "parcel-delivery-fee",
  "title": "宅配便の運賃",
  "subtitle": "荷物の運送料",
  "description": "宅配便で荷物を送る料金。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。調べる対象や数え方は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "07433",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "ほとんどの市で同じ価格になり、市どうしの順位にならないため"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2010
  },
  "yearExclusions": [
    {
      "years": [
        2011,
        2012,
        2013,
        2014
      ],
      "kind": "series-break",
      "reason": "ほとんどの市で同じ価格になり、市どうしの順位にならないため"
    }
  ],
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
