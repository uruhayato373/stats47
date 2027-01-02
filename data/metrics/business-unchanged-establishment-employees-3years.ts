import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const businessUnchangedEstablishmentEmployees3years: MetricConfig = {
  "key": "business-unchanged-establishment-employees-3years",
  "title": "事業の中身を変えずに続いた事業所で働く人の数",
  "description": "3年間続いて主な事業の内容が変わらなかった民営事業所の従業者数。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000040855",
    "cdCat01": "001",
    "cdCat02": "025",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000040855"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1994
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "subtitle": "民営・3年間",
  "note": "民営の事業所が対象。3年前の前回の調査と比べた値。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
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
