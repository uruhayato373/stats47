import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherDwellingFloorAreaPerOwningHousehold: MetricConfig = {
  "key": "other-dwelling-floor-area-per-owning-household",
  "title": "自宅以外に持つ住宅の1世帯当たり延べ面積",
  "description": "住宅・土地統計調査の現住居以外の住宅を所有する世帯が持つ、住宅の延べ面積の1世帯当たりの平均。",
  "note": "標本調査の推計値。複数の住宅を持つ世帯は合計の面積。世帯が住んでいる都道府県で集計し、住宅がある県ではない。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003096056",
    "cdTab": "63",
    "cdCat01": "00007",
    "cdCat02": "00000",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003096056"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "2018年より後の住宅・土地統計調査には、他に持つ住宅の延べ面積の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
  },
  "yearFormat": "calendar",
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
    "isCalculated": false
  },
  "isActive": true
};
