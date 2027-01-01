import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterRestorationNationalBurdenRate: MetricConfig = {
  "key": "disaster-restoration-national-burden-rate",
  "title": "災害復旧の費用のうち国が負担する割合",
  "description": "公共土木施設の災害復旧の費用のうち、国が負担する割合の平均。",
  "note": "値は1を全額とした比率で、0.667なら3分の2を国が負担する。復旧の費用が税収に比べて大きいほど、国が負担する割合が上がる。県と市町村の工事を合わせた値。",
  "unit": "比率",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388024",
    "cdTab": "200",
    "cdCat01": "160",
    "cdCat02": "100",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388024"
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
    "decimalPlaces": 3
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
