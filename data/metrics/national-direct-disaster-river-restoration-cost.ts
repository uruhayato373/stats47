import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalDirectDisasterRiverRestorationCost: MetricConfig = {
  "key": "national-direct-disaster-river-restoration-cost",
  "title": "国が直接行う川の災害復旧の金額",
  "description": "国が管理する川が災害で壊れ、国が直すと決めた1年間の金額。",
  "note": "国が直接管理する施設の値。大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388015",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "110",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "valueScale": 0.001,
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388015"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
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
