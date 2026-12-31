import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureBondRestrictionRatio: MetricConfig = {
  "key": "prefecture-bond-restriction-ratio",
  "title": "地方債の発行を制限するかを判断する比率（起債制限比率）",
  "subtitle": "都道府県財政",
  "description": "借金の返済の重さから地方債の発行を制限するかを判断する比率。千分率で表す。",
  "note": "値が大きいほど返済の負担が重い。都道府県の決算の値で、市町村の分は含まない。",
  "unit": "‰",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173077",
    "cdTab": "114900",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173077"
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
    "from": 1987,
    "to": 2009
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
