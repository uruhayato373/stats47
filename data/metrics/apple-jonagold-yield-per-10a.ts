import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const appleJonagoldYieldPer10a: MetricConfig = {
  "key": "apple-jonagold-yield-per-10a",
  "title": "ジョナゴールド(りんご)の10a当たり収量",
  "description": "作物統計調査で調べた、ジョナゴールド(りんご)の結果樹面積10a(1000平方メートル)当たりの収穫量。",
  "note": "面積が小さい県は年による振れが大きい。品種別の値は調べた年が限られる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003048625",
    "cdCat01": "002",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003048625"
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
