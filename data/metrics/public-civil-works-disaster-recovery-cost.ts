import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicCivilWorksDisasterRecoveryCost: MetricConfig = {
  "key": "public-civil-works-disaster-recovery-cost",
  "title": "道路や河川などの災害復旧の事業費（国の直轄を含む）",
  "description": "国が直接行う分も含めた公共土木施設の災害復旧の事業費。",
  "note": "災害が起きた年ごとに集計する。大きな災害のあった年だけ値が跳ね上がる。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388038",
    "cdCat01": "100",
    "cdCat02": "100",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388038"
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
