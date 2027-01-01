import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureDebtServiceRatio: MetricConfig = {
  "key": "prefecture-debt-service-ratio",
  "title": "借金返済が財政に占める重さ（公債費比率）",
  "subtitle": "都道府県財政",
  "description": "自由に使える財源のうち借金の返済にあてる分の比率。千分率で表す。",
  "note": "値が大きいほど返済の負担が重い。235は23.5%にあたる。都道府県の決算の値で、市町村の分は含まない。",
  "unit": "‰",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173077",
    "cdTab": "114800",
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
    "from": 1989,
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
