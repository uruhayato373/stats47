import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const survivingPrivateEstablishmentEmployees2yearsTo2001: MetricConfig = {
  "key": "surviving-private-establishment-employees-2years-to-2001",
  "title": "2年間続いた事業所で働く人の数",
  "description": "2年前(1999年)の調査から続いた民営事業所で、2001年に働いていた人の数。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041613",
    "cdCat01": "017",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041613"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2001
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "subtitle": "民営・2年間（産業などが分からない事業所を除く）",
  "note": "事業内容などが分からない事業所を除いた特別集計。期間の長さが違う年の値とは比べられない。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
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
