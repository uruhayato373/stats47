import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const europeanPearYieldPer10a: MetricConfig = {
  "key": "european-pear-yield-per-10a",
  "title": "西洋なしの10a当たり収量",
  "description": "作物統計調査で調べた、西洋なしの結果樹面積10a(1000平方メートル)当たりの収穫量。",
  "note": "面積が小さい県は年による振れが大きい。ほぼ全ての県を調べた年の値で、主な産地だけを調べた年は含まない。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931837",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931837"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
