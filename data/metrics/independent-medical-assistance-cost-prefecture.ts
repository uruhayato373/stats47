import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const independentMedicalAssistanceCostPrefecture: MetricConfig = {
  "key": "independent-medical-assistance-cost-prefecture",
  "title": "県独自の医療費助成の額",
  "subtitle": "都道府県財政",
  "description": "都道府県が独自に行う扶助のうち、医療費の助成に当たる額。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173091",
    "cdTab": "100100",
    "cdCat01": "100",
    "cdCat03": "400",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173091"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2017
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
