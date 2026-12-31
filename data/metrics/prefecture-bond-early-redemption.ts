import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureBondEarlyRedemption: MetricConfig = {
  "key": "prefecture-bond-early-redemption",
  "title": "借金を期限より早く返した額",
  "subtitle": "都道府県財政",
  "description": "都道府県が地方債を返済期限より前に返した額。",
  "note": "都道府県の決算の値で、市町村の分は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173116",
    "cdTab": "100100",
    "cdCat01": "110",
    "cdCat03": "100",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173116"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat のデータベースに2009年度より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2009
  },
  "yearFormat": "fiscal",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
