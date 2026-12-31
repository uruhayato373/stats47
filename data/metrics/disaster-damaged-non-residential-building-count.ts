import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterDamagedNonResidentialBuildingCount: MetricConfig = {
  "key": "disaster-damaged-non-residential-building-count",
  "title": "災害で被害を受けた住宅以外の建物の棟数",
  "description": "風水害や地震などの災害で被害を受けた、住宅ではない建物の棟数。",
  "note": "1年度に起きた災害の合計で、大きな災害があった県が上位になる。",
  "unit": "棟",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388036",
    "cdCat01": "190",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388036"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
  "isActive": true
};
