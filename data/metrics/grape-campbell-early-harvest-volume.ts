import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const grapeCampbellEarlyHarvestVolume: MetricConfig = {
  "key": "grape-campbell-early-harvest-volume",
  "title": "キャンベルアーリー(ぶどう)の収穫量",
  "description": "作物統計調査で調べたキャンベルアーリー(ぶどう)の収穫量。",
  "note": "品種別の値は調べた年が限られる。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313861",
    "areaRemap": "single-prefecture-region",
    "cdCat01": "140",
    "cdCat02": "0900",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに2004年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2004]},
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
