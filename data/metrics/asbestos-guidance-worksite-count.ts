import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const asbestosGuidanceWorksiteCount: MetricConfig = {
  "key": "asbestos-guidance-worksite-count",
  "title": "アスベスト（石綿）の解体工事で行政指導した作業場の数",
  "description": "石綿（アスベスト）に関する解体などの工事で、自治体が行政指導した作業場の数。",
  "note": "大気汚染防止法に基づく指導。指導の多さは監視の手厚さにも左右される。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363358",
    "cdTab": "180",
    "cdCat01": "100",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363358"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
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
