import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefBaseballStadiumRunningCost: MetricConfig = {
  "key": "pref-baseball-stadium-running-cost",
  "title": "県営野球場の運営費",
  "subtitle": "都道府県財政",
  "description": "都道府県が野球場の運営と管理にかけた1年間の経常経費（人件費・物件費・維持補修費など）。",
  "note": "県営の野球場が無い府県は0。都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173120",
    "cdTab": "178000",
    "cdCat03": "410",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173120"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "e-Stat の表の2009年度以降にはこの区分の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2008
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
