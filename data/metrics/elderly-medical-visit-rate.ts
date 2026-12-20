import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyMedicalVisitRate: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2007, "reason": "社会・人口統計体系の老人医療事業年報の項目は 2007 年度までで終わっている (老人保健制度は 2008 年度に後期高齢者医療制度へ移った)" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "厚生労働省が老人保健制度の医療費・受給件数を保険者・市町村の報告から集計した業務の年報で、統計調査を原典としないため",
  "key": "elderly-medical-visit-rate",
  "title": "老人医療受診率",
  "subtitle": "1000人当たり",
  "unit": "人口千対",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J450220",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
