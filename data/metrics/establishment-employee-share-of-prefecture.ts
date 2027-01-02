import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const establishmentEmployeeShareOfPrefecture: MetricConfig = {
  "key": "establishment-employee-share-of-prefecture",
  "title": "県内で事業所に働く人に占める市区町村の割合",
  "description": "都道府県全体の事業所の従業者数を100としたときの、その市区町村の従業者数の割合。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041449",
    "cdCat01": "007",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041449"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      1991,
      1996,
      2001
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "note": "国や地方公共団体の事業所を含み、勤め先の所在地で数える。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "supplementalSources": [
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040713",
        "cdCat01": "002",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040713"
      },
      "reason": "年ごとに別の表で公表される"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040986",
        "cdCat01": "008",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040986"
      },
      "reason": "年ごとに別の表で公表される"
    }
  ],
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
