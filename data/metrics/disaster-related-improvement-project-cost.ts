import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterRelatedImprovementProjectCost: MetricConfig = {
  "key": "disaster-related-improvement-project-cost",
  "title": "災害復旧に合わせた改良工事の金額",
  "description": "災害で壊れた所を直すときに、再び壊れないよう周りも改良する工事の金額。",
  "note": "復旧そのものの費用と、改良の費用の合計。大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388039",
    "cdTab": "140",
    "cdCat01": "100",
    "cdCat02": "100",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "valueScale": 0.001,
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388039"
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
