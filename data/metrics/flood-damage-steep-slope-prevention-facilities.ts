import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageSteepSlopePreventionFacilities: MetricConfig = {
  "key": "flood-damage-steep-slope-prevention-facilities",
  "title": "水害によるがけ崩れ防止の施設の被害額",
  "description": "大雨や台風などの水害で1年間に受けたがけ崩れ防止の施設の被害の金額。",
  "note": "大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003153048",
    "cdTab": "0130",
    "cdCat01": "60",
    "cdCat02": "10",
    "valueScale": 0.001,
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153048"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014
    ]
  },
  "yearFormat": "calendar",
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
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の県別の表が無い"
  }
};
