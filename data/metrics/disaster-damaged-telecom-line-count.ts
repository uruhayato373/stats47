import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterDamagedTelecomLineCount: MetricConfig = {
  "key": "disaster-damaged-telecom-line-count",
  "title": "災害で被害を受けた通信の回線数",
  "description": "風水害や地震などの災害で1年間に被害を受けた電話などの回線の数。",
  "note": "大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "回線",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388036",
    "cdCat01": "290",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388036"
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
