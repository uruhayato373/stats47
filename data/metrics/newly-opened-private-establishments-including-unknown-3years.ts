import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newlyOpenedPrivateEstablishmentsIncludingUnknown3years: MetricConfig = {
  "key": "newly-opened-private-establishments-including-unknown-3years",
  "title": "新しくできた事業所の数",
  "subtitle": "民営・3年間（産業などが分からない事業所を含む）",
  "description": "不詳の事業所も含めて数えたとき、3年前の調査の後に新しくできた民営事業所の数。",
  "note": "事業内容などが分からない事業所を含む。3年前の調査と比べた値。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041656",
    "cdCat01": "006",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041656"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2004
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
