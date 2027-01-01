import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterLandslidePreventionRestorationSiteCount: MetricConfig = {
  "key": "disaster-landslide-prevention-restoration-site-count",
  "title": "地すべり防止の施設の災害復旧工事の箇所数",
  "description": "災害で壊れ、国の補助を受けて直すと決まった地すべり防止の施設の箇所の数。",
  "note": "国の補助を受けて復旧した工事の値。大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "か所",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388008",
    "cdTab": "100",
    "cdCat01": "160",
    "cdCat03": "100",
    "cdCat04": "100",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388008"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016
    ]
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
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年度より後の県別の表が無い"
  }
};
