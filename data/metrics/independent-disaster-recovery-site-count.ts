import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const independentDisasterRecoverySiteCount: MetricConfig = {
  "key": "independent-disaster-recovery-site-count",
  "title": "国の補助を受けずに行う災害復旧の箇所数",
  "description": "自治体が単独で行う災害復旧事業の箇所の数。",
  "note": "災害が起きた年ごとに集計する。大きな災害のあった年だけ値が跳ね上がる。",
  "unit": "か所",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388013",
    "cdTab": "100",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat04": "100",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388013"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
  "isActive": true
};
