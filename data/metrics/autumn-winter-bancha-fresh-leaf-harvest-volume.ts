import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const autumnWinterBanchaFreshLeafHarvestVolume: MetricConfig = {
  "key": "autumn-winter-bancha-fresh-leaf-harvest-volume",
  "title": "秋冬に摘む番茶の生葉の収穫量",
  "description": "作物統計調査で調べた、冬春秋番茶の生葉の収穫量。",
  "note": "茶の調査は主な産地を中心に行う年があり、全国をそろえた年の値を使う。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003050354",
    "cdCat01": "018",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003050354"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat のデータベースに2009年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2009
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
